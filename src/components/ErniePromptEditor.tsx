import { useState, useRef } from 'react';
import { Button, Input, Select, Slider, Card, InputNumber } from 'antd';
import { callErnieAPI } from '../services/ernieService';
import ResultVisualization from './ResultVisualization';

const ErniePromptEditor = () => {
  // 1. Prompt模板库（可扩展为接口拉取）
  const promptTemplates = useRef([
    {
      id: 'default',
      name: '通用对话',
      content: '你是一个智能助手，友好回答用户问题：{{userInput}}',
    },
    {
      id: 'seo',
      name: 'SEO文案',
      content:
        '为标题「{{userInput}}」生成3条SEO优化文案，要求包含关键词，字数80-100字',
    },
    {
      id: 'code',
      name: '代码生成',
      content: '用{{lang}}语言实现{{userInput}}功能，添加详细注释',
    },
  ]);

  // 2. 编排状态：模板选择/参数配置/上下文
  const [selectedTemplate, setSelectedTemplate] = useState('default');
  const [userInput, setUserInput] = useState('');
  const [temperature, setTemperature] = useState(0.7); // 随机性参数
  const [lang, setLang] = useState('JavaScript'); // 代码模板扩展参数
  const [chatContext, setChatContext] = useState<
    Array<{ role: string; content: string }>
  >([]); // 多轮上下文

  // 3. 加载状态
  const [loading, setLoading] = useState(false);

  // 生成最终提交的Prompt（模板+参数替换）
  const generateFinalPrompt = () => {
    const template = promptTemplates.current.find(
      (t) => t.id === selectedTemplate
    );
    let finalContent = template?.content || '';
    // 替换模板变量
    finalContent = finalContent.replace('{{userInput}}', userInput);
    finalContent = finalContent.replace('{{lang}}', lang);
    return finalContent;
  };

  // 提交Prompt到文心一言
  const handleSubmit = async () => {
    if (!userInput) return;
    setLoading(true);
    // 生成最终Prompt
    const finalPrompt = generateFinalPrompt();
    // 构造多轮上下文（追加用户输入）
    const newContext = [...chatContext, { role: 'user', content: finalPrompt }];
    try {
      // 调用文心一言API
      const aiResult = await callErnieAPI({
        messages: newContext,
        temperature,
      });
      // 更新上下文（追加AI回复）
      setChatContext([...newContext, { role: 'assistant', content: aiResult }]);
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
      <ResultVisualization chatContext={chatContext} />
      <Card variant={'borderless'}>
        {/* 1. 模板选择 */}
        <div style={{ marginBottom: '15px' }}>
          <label style={{ marginRight: '10px' }}>选择Prompt模板：</label>
          <Select
            value={selectedTemplate}
            onChange={setSelectedTemplate}
            style={{ width: 200 }}
          >
            {promptTemplates.current.map((t) => (
              <Select.Option key={t.id} value={t.id}>
                {t.name}
              </Select.Option>
            ))}
          </Select>
        </div>

        {/* 2. 扩展参数配置（根据模板动态展示） */}
        {selectedTemplate === 'code' && (
          <div style={{ marginBottom: '15px' }}>
            <label style={{ marginRight: '10px' }}>编程语言：</label>
            <Select value={lang} onChange={setLang} style={{ width: 200 }}>
              <Select.Option value="JavaScript">JavaScript</Select.Option>
              <Select.Option value="Python">Python</Select.Option>
              <Select.Option value="Java">Java</Select.Option>
            </Select>
          </div>
        )}

        {/* 3. 随机性参数调整 */}
        <div style={{ marginBottom: '15px' }}>
          <label>随机性（Temperature）：{temperature}</label>
          <Slider
            min={0}
            max={1}
            step={0.1}
            value={temperature}
            onChange={setTemperature}
            style={{ width: 300, marginLeft: '10px' }}
          />
        </div>

        {/* 4. 用户输入 */}
        <Input.TextArea
          placeholder="发消息"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          rows={4}
          style={{ marginBottom: '15px' }}
        />

        {/* 5. 提交按钮 */}
        <Button type="primary" onClick={handleSubmit} loading={loading}>
          提交
        </Button>
      </Card>
    </div>
  );
};

export default ErniePromptEditor;
