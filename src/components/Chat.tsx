import { useState } from 'react';
import { callErnieAPI } from '../services/ernieService';

const Chat = () => {
  const [inputValue, setInputValue] = useState('');
  const [chatHistory, setChatHistory] = useState<
    Array<{ role: string; content: string }>
  >([]);
  const [loading, setLoading] = useState(false);

  /**
   * 处理发送按钮点击事件
   */
  const handleSendMessage = async () => {
    if (!inputValue.trim() || loading) return;

    // 将用户输入加入对话历史
    const userMessage = { role: 'user', content: inputValue };
    setChatHistory((prev) => [...prev, userMessage]);
    setInputValue('');
    setLoading(true);

    try {
      // 调用v2接口获取AI回复
      const aiReply = await callErnieAPI(inputValue);
      // 将AI回复加入对话历史
      setChatHistory((prev) => [
        ...prev,
        { role: 'assistant', content: aiReply },
      ]);
    } catch (err) {
      // 错误提示加入对话历史
      setChatHistory((prev) => [
        ...prev,
        { role: 'system', content: (err as Error).message },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: '700px', margin: '50px auto', fontFamily: 'Arial' }}>
      <h2 style={{ textAlign: 'center' }}>
        文心一言v2智能对话（兼容OpenAI协议）
      </h2>

      {/* 对话历史展示区 */}
      <div
        style={{
          height: '400px',
          border: '1px solid #e0e0e0',
          borderRadius: '8px',
          padding: '15px',
          marginBottom: '15px',
          overflowY: 'auto',
        }}
      >
        {chatHistory.length === 0 ? (
          <p style={{ color: '#999', textAlign: 'center' }}>
            请输入问题开始对话
          </p>
        ) : (
          chatHistory.map((msg, index) => (
            <div
              key={index}
              style={{
                marginBottom: '12px',
                textAlign: msg.role === 'user' ? 'right' : 'left',
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  maxWidth: '70%',
                  backgroundColor:
                    msg.role === 'user'
                      ? '#4096ff'
                      : msg.role === 'system'
                      ? '#f5f5f5'
                      : '#f0f9ff',
                  color: msg.role === 'user' ? '#fff' : '#333',
                }}
              >
                {msg.content}
              </span>
            </div>
          ))
        )}
      </div>

      {/* 输入区 */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="请输入你的问题..."
          style={{
            flex: 1,
            padding: '10px',
            borderRadius: '6px',
            border: '1px solid #e0e0e0',
            resize: 'none',
            height: '80px',
          }}
          onKeyDown={(e) => {
            // 回车发送（按住shift可换行）
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
        />
        <button
          onClick={handleSendMessage}
          disabled={loading}
          style={{
            padding: '0 20px',
            borderRadius: '6px',
            border: 'none',
            backgroundColor: '#4096ff',
            color: '#fff',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? '思考中...' : '发送'}
        </button>
      </div>
    </div>
  );
};

export default Chat;
