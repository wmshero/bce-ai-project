import ReactMarkdown from 'react-markdown';
import { Card, Typography } from 'antd';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { dracula } from 'react-syntax-highlighter/dist/esm/styles/prism';
const { Text } = Typography;

// 结果展示组件
const ResultVisualization = ({
  chatContext,
}: {
  chatContext: Array<{ role: string; content: string }>;
}) => {
  if (chatContext.length === 0)
    return <div style={{ marginTop: '20px' }}>暂无对话结果</div>;

  return (
    <Card variant={'borderless'} style={{ marginTop: '20px' }}>
      <div style={{ maxHeight: '600px', overflowY: 'auto', padding: '10px' }}>
        {chatContext.map((msg, index) => (
          <div
            key={index}
            style={{
              marginBottom: '15px',
              padding: '10px',
              borderRadius: '8px',
              backgroundColor: msg.role === 'user' ? '#e6f7ff' : '#f5f5f5',
              textAlign: msg.role === 'user' ? 'right' : 'left',
            }}
          >
            <Text strong>{msg.role === 'user' ? '用户：' : 'AI回复：'}</Text>
            {/* 渲染Markdown格式结果 */}
            <ReactMarkdown
              components={{
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  return !inline && match ? (
                    <div className="my-2 rounded-lg overflow-hidden">
                      <SyntaxHighlighter
                        language={match[1]}
                        style={dracula}
                        PreTag="div"
                        {...props}
                      >
                        {String(children).replace(/\n$/, '')}
                      </SyntaxHighlighter>
                    </div>
                  ) : (
                    <code
                      className={`px-1 py-0.5 rounded bg-gray-200 text-primary font-mono text-sm ${className}`}
                      {...props}
                    >
                      {children}
                    </code>
                  );
                },
                p: ({ children }) => (
                  <p className="my-2 leading-relaxed">{children}</p>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc pl-5 my-2">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal pl-5 my-2">{children}</ol>
                ),
                h1: ({ children }) => (
                  <h1 className="text-2xl font-bold my-4">{children}</h1>
                ),
                h2: ({ children }) => (
                  <h2 className="text-xl font-bold my-3">{children}</h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-lg font-bold my-2">{children}</h3>
                ),
              }}
            >
              {msg.content}
            </ReactMarkdown>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default ResultVisualization;
