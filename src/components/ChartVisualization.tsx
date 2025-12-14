// 示例：AI返回JSON数据后渲染ECharts图表
import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

const ChartVisualization = ({ aiResult }: { aiResult: string }) => {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 尝试解析AI返回的JSON数据
    try {
      const data = JSON.parse(aiResult);
      if (data.chartData) {
        const myChart = echarts.init(chartRef.current);
        myChart.setOption({
          title: { text: 'AI生成数据可视化' },
          xAxis: { type: 'category', data: data.xAxis },
          yAxis: { type: 'value' },
          series: [{ data: data.chartData, type: 'bar' }],
        });
      }
    } catch (err) {
      console.log('非图表数据，跳过可视化');
    }
  }, [aiResult]);

  return (
    <div
      ref={chartRef}
      style={{ width: '100%', height: '400px', marginTop: '20px' }}
    ></div>
  );
};

export default ChartVisualization;
