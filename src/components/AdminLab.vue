<template>
  <div class="labList">

    <!-- 数据导入 -->
    <div class="import-section">
      <div class="section-header">导入实验室数据</div>
      <el-upload
          class="upload-demo"
          action="http://localhost:8080/api/lab/import"
          :headers="uploadHeaders"
          :show-file-list="false"
          accept=".xls,.xlsx"
          :on-success="handleImportSuccess"
          :on-error="handleImportError"
      >
        <el-button type="primary">上传Excel文件</el-button>
      </el-upload>
    </div>

    <!-- 添加实验室区域 -->
    <div class="addLab">
      <div class="section-header">添加实验室</div>
      <el-row gutter="20">
        <el-col :span="4">
          <el-input v-model="newLab.id" placeholder="实验室ID" />
        </el-col>
        <el-col :span="4">
          <el-input v-model="newLab.name" placeholder="实验室名称" />
        </el-col>
        <el-col :span="4">
          <el-input v-model="newLab.staffId" placeholder="负责人ID" />
        </el-col>
        <el-col :span="4">
          <el-input v-model="newLab.capacity" placeholder="容量" />
        </el-col>
        <el-col :span="4">
          <el-input v-model="newLab.configuration" placeholder="配置" />
        </el-col>
        <el-col :span="4">
          <el-select v-model="newLab.status" placeholder="请选择状态">
            <el-option label="可用" value="Available"/>
            <el-option label="不可用" value="NotAvailable"/>
            <el-option label="正在维护" value="Maintenance"/>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" @click="addNewLab">添加</el-button>
        </el-col>
      </el-row>
    </div>

    <!-- 多条件筛选 -->
    <div class="searchLab" style="margin: 20px 0;">
      <el-row :gutter="20">
        <el-col :span="4">
          <el-select v-model="filters.labId" filterable clearable placeholder="选择实验室">
            <el-option v-for="lab in allLabs" :key="lab.id" :label="lab.name" :value="lab.id"/>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select v-model="filters.staffId" filterable clearable placeholder="选择负责人">
            <el-option v-for="lab in allLabs" :key="lab.staffId" :label="lab.staffId" :value="lab.staffId"/>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select v-model="filters.capacity" filterable clearable placeholder="选择容量">
            <el-option v-for="lab in allLabs" :key="lab.capacity" :label="lab.capacity" :value="lab.capacity"/>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select v-model="filters.configuration" filterable clearable placeholder="选择配置">
            <el-option v-for="lab in allLabs" :key="lab.configuration" :label="lab.configuration" :value="lab.configuration"/>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select v-model="filters.status" filterable clearable placeholder="选择状态">
            <el-option label="可用" value="Available"/>
            <el-option label="不可用" value="NotAvailable"/>
            <el-option label="正在维护" value="Maintenance"/>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" @click="handleQuery">查询</el-button>
        </el-col>
      </el-row>
    </div>

    <!-- 表格 -->
    <el-table border :data="labs">
      <el-table-column label="实验室名称" prop="name"/>
      <el-table-column label="实验室ID" prop="id"/>
      <el-table-column label="负责人ID" prop="staffId"/>
      <el-table-column label="容量" prop="capacity"/>
      <el-table-column label="配置" prop="configuration"/>
      <el-table-column label="状态" prop="status">
        <template #default="scope">{{ statusLabel(scope.row.status) }}</template>
      </el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="danger" @click="confirmDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <el-pagination
        v-model:current-page="pageNum"
        v-model:page-size="pageSize"
        :page-sizes="[5,10,20,50]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
        style="margin-top: 20px; text-align: right;"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { addLab, deleteLab } from '@/api/adminLab'
import { getAllLabs, getLabsPage } from '@/api/Lab'
import { ElMessageBox, ElMessage } from 'element-plus'

// 上传 headers
const uploadHeaders = {
  token: localStorage.getItem('token')
}

// 上传成功回调
const handleImportSuccess = (response) => {
  ElMessage.success(response?.msg || '导入成功')
  fetchLabs()
}

// 上传失败回调
const handleImportError = (err) => {
  ElMessage.error('导入失败: ' + (err.message || ''))
}

const labs = ref([])       // 当前页显示
const allLabs = ref([])    // 下拉选项
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)

const newLab = ref({
  id:'', name:'', staffId:'', capacity:'', configuration:'', status:''
})

const filters = ref({
  labId:'', staffId:'', capacity:'', configuration:'', status:''
})

onMounted(async () => {
  try {
    const res = await getAllLabs()
    allLabs.value = res.data
    fetchLabs()
  } catch (error) {
    ElMessage.error('获取实验室列表失败：' + error.message)
  }
})

const handleQuery = () => {
  pageNum.value = 1
  fetchLabs()
}
const fetchLabs = async () => {
  try {
    const res = await getLabsPage({
      labId: filters.value.labId,
      staffId: filters.value.staffId,
      capacity: filters.value.capacity,
      configuration: filters.value.configuration,
      status: filters.value.status,
      page: pageNum.value - 1,
      size: pageSize.value
    })
    labs.value = res.data.list || []
    total.value = res.data.total || 0
  } catch (error) {
    ElMessage.error('获取实验室失败：' + error.message)
  }
}

// 添加实验室
const addNewLab = async () => {
  if(!newLab.value.id || !newLab.value.name || !newLab.value.staffId || !newLab.value.capacity || !newLab.value.configuration || !newLab.value.status){
    ElMessage.warning('请填写完整信息')
    return
  }
  try {
    const res = await addLab({...newLab.value})
    if(res.code===200){
      ElMessage.success('添加成功')
      handleQuery()
      newLab.value = {id:'',name:'',staffId:'',capacity:'',configuration:'',status:''}
    } else {
      ElMessage.error('添加失败')
    }
  } catch(e){
    ElMessage.error('添加失败')
  }
}

// 删除实验室
const confirmDelete = async (lab) => {
  try {
    await ElMessageBox.confirm('确定删除该实验室？','提示',{
      confirmButtonText:'确认',
      cancelButtonText:'取消',
      type:'warning'
    })
    await deleteLab(lab.id)
    ElMessage.success('删除成功')
    handleQuery()
  } catch {}
}

// 分页事件
const handleSizeChange = (size) => {
  pageSize.value = size
  pageNum.value = 1
  fetchLabs()
}
const handlePageChange = (page) => {
  pageNum.value = page
  fetchLabs()
}

// 状态标签
const statusLabel = (status) => {
  return status==='Available'?'可用':status==='NotAvailable'?'不可用':'正在维护'
}
</script>

<style scoped>
.labList {
  padding: 30px;
  background: #f7f8fc;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
}
.import-section {
  background: #fff;
  padding: 25px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  margin-bottom: 30px;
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
.addLab {
  background: #fff;
  padding: 25px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  margin-bottom: 30px;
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
.input-field {
  background-color: #f4f7fb;
  border-radius: 8px;
  padding: 10px;
  font-size: 14px;
  border: 1px solid #e4e8f0;
  transition: border 0.3s ease;
}
.input-field:focus {
  border-color: #5C6BC0;
  box-shadow: 0 0 5px rgba(92, 107, 192, 0.5);
}
.add-button {
  background: linear-gradient(135deg, #4CAF50, #388E3C);
  color: white;
  font-weight: 600;
  border-radius: 8px;
  padding: 12px;
  font-size: 16px;
  width: 100%;
  transition: transform 0.3s ease, background 0.3s ease;
}
.add-button:hover {
  background: linear-gradient(135deg, #388E3C, #4CAF50);
  transform: translateY(-2px);
}
.labTable {
  margin-top: 30px;
  background: #fff;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}
.lab-table .el-table__header {
  background-color: #f1f3f8;
  color: #6c6f75;
  font-weight: 600;
}
.lab-table .el-table__header th {
  font-size: 14px;
}
.lab-table .el-table__body tr:hover {
  background-color: #f7f8fc;
}
.delete-button {
  background-color: #e57373;
  color: white;
  font-weight: 600;
  border-radius: 4px;
  padding: 8px 16px;
  font-size: 14px;
  transition: background-color 0.3s ease;
}
.delete-button:hover {
  background-color:#e53935;
  transform: translateY(-2px);
}
</style>
