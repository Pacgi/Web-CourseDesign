<template>
  <div class="courseList">
    <!-- 管理员提示信息 -->
    <div class="admin-tip">
      <el-row>
        <el-col :span="24">
          <div class="admin-tip-content">
            <el-icon name="el-icon-info" class="admin-tip-icon" />
            <span class="admin-tip-text">欢迎来到实验室管理系统 - 数据统计界面</span>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 饼图区域 -->
    <div class="chart-section">
      <div class="section-header">
        <span>实验室状态统计</span>
      </div>
      <div class="section-description">
        统计各实验室状态数量，可视化展示当前系统状态分布。
      </div>
      <div ref="pieChart" style="width: 100%; height: 400px;"></div>
    </div>

    <!-- 柱状图区域 -->
    <div class="chart-section" style="margin-top: 40px;">
      <div class="section-header">
        <span>负责人实验室数量柱状图</span>
      </div>
      <div class="section-description">
        统计每个负责人所管理的实验室数量。
      </div>
      <div ref="barChart" style="width: 100%; height: 400px;"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'
import { getAllLabs, getLabStatusCount } from '@/api/Lab'
import { ElMessage } from 'element-plus'

const pieChart = ref(null)
const barChart = ref(null)
let pieInstance = null
let barInstance = null

// 渲染饼图
const renderPieChart = (data) => {
  const option = {
    title: { text: '实验室状态统计', left: 'center' },
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left' },
    series: [
      {
        name: '实验室数量',
        type: 'pie',
        radius: '50%',
        data: [
          { value: data.Available || 0, name: '可用' },
          { value: data.NotAvailable || 0, name: '不可用' },
          { value: data.Maintenance || 0, name: '正在维护' }
        ],
        emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.5)' } }
      }
    ]
  }
  pieInstance.setOption(option)
}

// 渲染负责人柱状图
const renderBarChart = (labs) => {
  // 统计每个负责人数量
  const countMap = labs.reduce((acc, lab) => {
    acc[lab.staffId] = (acc[lab.staffId] || 0) + 1
    return acc
  }, {})

  const staffIds = Object.keys(countMap)
  const labCounts = Object.values(countMap)

  const option = {
    title: { text: '负责人实验室数量柱状图', left: 'center' },
    tooltip: {},
    xAxis: { type: 'category', data: staffIds, name: '负责人ID' },
    yAxis: { type: 'value', name: '实验室数量' },
    series: [
      { name: '实验室数量', type: 'bar', data: labCounts, itemStyle: { color: '#4CAF50' } }
    ]
  }
  barInstance.setOption(option)
}

onMounted(async () => {
  try {
    pieInstance = echarts.init(pieChart.value)
    barInstance = echarts.init(barChart.value)

    // 饼图数据
    const pieRes = await getLabStatusCount()
    renderPieChart(pieRes.data)

    // 柱状图数据
    const allLabsRes = await getAllLabs()
    renderBarChart(allLabsRes.data)

    window.addEventListener('resize', () => {
      pieInstance.resize()
      barInstance.resize()
    })
  } catch (error) {
    ElMessage.error('获取实验室统计数据失败: ' + error.message)
  }
})
</script>

<style scoped>
.courseList {
  padding: 30px;
  background: #f7f8fc;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
}
.admin-tip {
  background-color: #d0d9f3;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}
.admin-tip-content {
  display: flex;
  align-items: center;
  font-size: 16px;
  color: #3c4b6e;
}
.admin-tip-icon {
  color: #5f77db;
  margin-right: 8px;
  font-size: 20px;
}
.admin-tip-text {
  font-weight: bold;
}
.chart-section {
  background: #fff;
  padding: 25px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}
.section-header {
  font-size: 18px;
  font-weight: bold;
  color: #4a4a4a;
  margin-bottom: 10px;
}
.section-description {
  font-size: 14px;
  color: #7a7a7a;
  margin-bottom: 20px;
}
</style>
