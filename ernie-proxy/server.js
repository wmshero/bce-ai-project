const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { log } = require('node:console');
require('dotenv').config();

const app = express();
const PORT = process.env.PROXY_PORT || 3001;

// 1. 配置跨域：允许前端源（localhost:5173）访问
app.use(
  cors({
    origin: 'http://localhost:5173', // 精准匹配前端地址，生产环境替换为你的域名
    methods: ['POST'], // 仅允许POST请求
    allowedHeaders: ['Content-Type'],
  })
);

// 2. 解析JSON请求体
app.use(express.json());

// 3. 定义代理接口：前端请求这个接口，后端中转到文心一言
app.post('/api/ernie-v2/chat', async (req, res) => {
  try {
    // 校验请求参数
    if (!req.body.messages || !Array.isArray(req.body.messages)) {
      return res.status(400).json({ error: '缺少messages参数' });
    }

    // 后端请求文心一言API（服务端无跨域限制）
    const response = await axios.post(process.env.ERNIE_V2_ENDPOINT, req.body, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.ERNIE_API_KEY}`,
      },
    });
    // 将文心一言的响应返回给前端
    res.json({
      success: true,
      data: response.data.result,
    });
  } catch (error) {
    console.error('代理请求失败:', error);
    res.status(500).json({
      success: false,
      error: 'AI接口调用失败，请稍后重试',
      detail: error.message,
    });
  }
});

// 启动后端服务
app.listen(PORT, () => {
  console.log(`代理服务运行在：http://localhost:${PORT}`);
});
