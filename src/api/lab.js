// 上传实验室Excel文件
export async function importLabs(file) {
    const token = localStorage.getItem('token');
    if (!token) {
        console.error('Token is missing.');
        throw new Error('后端未验证，无法上传');
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch('http://localhost:8080/api/lab/import', {
            method: 'POST',
            headers: {
                'token': token
                // 注意: 不能手动设置 Content-Type 为 multipart/form-data
                // fetch 会根据 FormData 自动设置正确的 boundary
            },
            body: formData,
            credentials: 'include'
        });

        if (response.ok) {
            const text = await response.text(); // 后端返回的是字符串
            return { code: 200, msg: text };
        } else {
            const errorText = await response.text();
            console.error('Upload failed:', errorText);
            throw new Error(errorText || '上传失败');
        }
    } catch (error) {
        console.error('上传过程中出错:', error);
        throw error;
    }
}

export async function getLabsPage({
  labId = '',
  staffId = '',
  capacity = '',
  configuration = '',
  status = '',
  page = 0,
  size = 10
} = {}) {
  const token = localStorage.getItem('token')
  if (!token) throw new Error('未登录或Token丢失')

  const params = new URLSearchParams()
  if (labId) params.append('labId', labId)
  if (staffId) params.append('staffId', staffId)
  if (capacity !== '') params.append('capacity', capacity)
  if (configuration) params.append('configuration', configuration)
  if (status) params.append('status', status)
  params.append('page', page)
  params.append('size', size)

  const res = await fetch(`http://localhost:8080/api/lab/schedule/page?${params.toString()}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json', 'token': token },
    credentials: 'include'
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`请求失败: ${res.status} ${text}`)
  }

  return await res.json()
}

// api/lab.js
// 获取实验室信息
export async function getLabInfo() {
    const token = localStorage.getItem('token');
    if (!token) {
        console.error('Token is missing.');
        throw new Error('后端未验证，无法登录');  // 如果没有token，抛出错误
    }

    try {
        const response = await fetch('http://localhost:8080/api/lab/info', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'token': token
            },
            credentials: 'include'
        });

        if (response.ok) {
            const data = await response.json();
           // console.log('实验室信息：', data);
            return data;

        }
        else{
            const errorText = await response.text();
            console.error('Error fetching data:', errorText);
            throw new Error('请求失败');
        }

    } catch (error) {
        console.error('请求过程出错:', error);
        throw error;
    }
}
export async function getAllLabs() {
  const token = localStorage.getItem('token');  // 获取 token
  if (!token) {
    throw new Error('未登录或 token 缺失');
  }

  try {
    const response = await fetch('http://localhost:8080/api/lab/labs/all', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'token': token
      },
      mode: 'cors',
      credentials: 'include'  // 如果需要发送 Cookie
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('请求失败:', errorText);
      throw new Error('请求实验室列表失败');
    }

    const data = await response.json();
    return data;  // 返回完整响应 { code: 200, data: [...] }
  } catch (error) {
    console.error('获取实验室列表出错:', error);
    throw error;
  }
}
// 获取实验室预约信息
export async function getScheduleData() {
    const token = localStorage.getItem('token');  // 从 localStorage 获取 token
    if (!token) {
        console.error('Token is missing.');
        throw new Error('后端未验证，无法登录');  // 如果没有token，抛出错误
    }

    try {
        const response = await fetch('http://localhost:8080/api/lab/schedule', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'token': token
            },
            mode : 'cors',
            credentials: 'include' // 如果需要发送 Cookie
        });

        if (!response.ok) {
            // 捕获响应失败的情况
            const errorText = await response.text();
            console.error('Error fetching data:', errorText);
            throw new Error('请求失败');
        }

        // 解析 JSON 数据并打印
        const data = await response.json();
        //console.log('获取的实验室预约数据：', data); // 这里会打印解析后的 JSON 数据

        return data;  // 返回数据
    } catch (error) {
        // 捕获任何错误（包括 fetch 错误、JSON 解析错误等）
        console.error('请求过程出错:', error);
        throw error; // 抛出错误，方便上层调用处理
    }
}


// 获取实验室管理员信息
export async function getLabManager() {
    const token = localStorage.getItem('token');  // 从 localStorage 获取 token
    if (!token) {
        console.error('Token is missing.');
        throw new Error('后端未验证，无法登录');  // 如果没有token，抛出错误
    }

    try {
        const response = await fetch('http://localhost:8080/api/lab/manager', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'token': token
            },
            mode : 'cors',
            credentials: 'include' // 如果需要发送 Cookie
        });

        if (!response.ok) {
            // 捕获响应失败的情况
            const errorText = await response.text();
            console.error('Error fetching data:', errorText);
            throw new Error('请求失败');
        }

        // 解析 JSON 数据并打印
        const data = await response.json();
        //console.log('获取的实验室负责人信息：', data); // 这里会打印解析后的 JSON 数据

        return data;  // 返回数据
    } catch (error) {
        // 捕获任何错误（包括 fetch 错误、JSON 解析错误等）
        console.error('请求过程出错:', error);
        throw error; // 抛出错误，方便上层调用处理
    }
}

//获取所有实验室信息
export async function getLabs() {
    const token = localStorage.getItem('token');  // 从 localStorage 获取 token
    if (!token) {
        console.error('Token is missing.');
        throw new Error('后端未验证，无法登录');  // 如果没有token，抛出错误
    }

    try {
        const response = await fetch('http://localhost:8080/api/lab/labs', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'token': token
            },
            mode : 'cors',
            credentials: 'include' // 如果需要发送 Cookie
        });

        if (!response.ok) {
            // 捕获响应失败的情况
            const errorText = await response.text();
            console.error('Error fetching data:', errorText);
            throw new Error('请求失败');
        }

        // 解析 JSON 数据并打印
        const data = await response.json();
        //console.log('获取的实验室预约数据：', data); // 这里会打印解析后的 JSON 数据

        return data;  // 返回数据
    } catch (error) {
        // 捕获任何错误（包括 fetch 错误、JSON 解析错误等）
        console.error('请求过程出错:', error);
        throw error; // 抛出错误，方便上层调用处理
    }
}

// 根据实验室id和week获取预约数据
// api/lab.js
import axios from 'axios';

// 根据实验室id和周次获取预约数据
export async function updateScheduleData(labId, week, token) {
    // 构造请求数据
    const requestData = {
        labId: labId,  // 选择的实验室 ID
        week: week,    // 选择的周次
    };

    try {
        // 发送 POST 请求
        const response = await axios.post('http://localhost:8080/api/lab/schedule', requestData, {
            headers: {
                'Content-Type': 'application/json',
                'token': token
            }
        });

        // 处理成功响应
        if (response.data.code === 200) {

            return response.data;  // 返回已经解析好的数据
        } else {

            throw new Error('提交失败，请检查网络问题');
        }
    } catch (error) {
        // 处理错误
        console.error('提交请求出错:', error);
        throw error; // 抛出错误让调用者处理
    }
}

// 更新实验室信息
export async function postLabInfo(id) {
    const token = localStorage.getItem('token');
    if (!token) {
        console.error('Token is missing.');
        throw new Error('后端未验证，无法登录');  // 如果没有token，抛出错误
    }

    // console.log("传递来的Id为:"+id)
    const requestData = {
        id: id,
    }
    try {
        const response = await axios.post('http://localhost:8080/api/lab/info', requestData, {
            headers: {
                'Content-Type': 'application/json',
                'token': token
            }
        });

        if (response.data.code === 200) {

            // console.log("返回的数据为：" + JSON.stringify(response.data, null, 2));
            return response.data;  // 返回已经解析好的数据
        } else {
            const errorText = await response.text();
            console.error('Error fetching data:', errorText);
            throw new Error('请求失败');
        }

    } catch (error) {
        console.error('请求过程出错:', error);
        throw error;  // 抛出错误
    }
}

// 更新实验室负责人信息
export async function postLabManager(id) {
    const token = localStorage.getItem('token');  // 从 localStorage 获取 token
    if (!token) {
        console.error('Token is missing.');
        throw new Error('后端未验证，无法登录');  // 如果没有token，抛出错误
    }
    //请求体
    const requestData = {
        id: id,
    }
    try {
        const response = await axios.post('http://localhost:8080/api/lab/manager', requestData, {
            headers: {
                'Content-Type': 'application/json',
                'token': token
            }
        });

        if (response.data.code === 200) {

            // console.log("返回的数据为：" + JSON.stringify(response.data, null, 2));
            return response.data;  // 返回已经解析好的数据
        } else {
            const errorText = await response.text();
            console.error('Error fetching data:', errorText);
            throw new Error('请求失败');
        }

    } catch (error) {
        console.error('请求过程出错:', error);
        throw error;  // 抛出错误，方便上层调用处理
    }
}

export async function getLabStatusCount() {
  const token = localStorage.getItem('token')
  if (!token) throw new Error('未登录或Token丢失')

  const res = await fetch('http://localhost:8080/api/lab/status/count', {
    method: 'GET',
    headers: { 'Content-Type': 'application/json', 'token': token },
    credentials: 'include'
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`请求失败: ${res.status} ${text}`)
  }

  return await res.json()
}


