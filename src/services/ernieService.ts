import axios from 'axios';

// 文心一言请求参数（支持多轮对话）
interface ErnieRequest {
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
  temperature?: number;
}

export const callErnieAPI = async (promptConfig: ErnieRequest) => {
  try {
    const response = await axios.post(
      import.meta.env.VITE_PROXY_API!,
      {
        ...promptConfig,
        temperature: promptConfig.temperature || 0.7,
      },

      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.data.success) {
      throw new Error(response.data.error);
    }
    return response.data.data;
  } catch (error) {
    console.error('请求代理接口失败:', error);
    throw new Error(
      (error as any).response?.data?.error || '网络异常，请检查后端服务'
    );
  }
};
