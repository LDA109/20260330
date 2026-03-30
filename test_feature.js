const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_URL = 'http://localhost:3000/api/v1/messages';
const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5YWU3YmY1MDdiMjAxOGU1ZmUzYjQzOCIsImlhdCI6MTc3NDg1MjI5NiwiZXhwIjoxNzc0ODU1ODk2fQ.sGVPEWwM03xkq3MOpHaPTDVhNGVFKUtwqFbVxMqHnWU'; // Token của John
const TARGET_ID = '69ae8395b920cf1db1469635'; // ID của Đức Anh

async function runTest() {
    console.log("--- BẮT ĐẦU TEST TÍNH NĂNG NHẮN TIN ---\n");

    try {
        // 1. TEST GỬI TEXT
        console.log("1. Đang test gửi tin nhắn TEXT...");
        const textForm = new FormData();
        textForm.append('to', TARGET_ID);
        textForm.append('text', 'Chào Đức Anh, đây là tin nhắn TEXT test!');

        const textRes = await axios.post(API_URL, textForm, {
            headers: { 
                ...textForm.getHeaders(),
                'Authorization': `Bearer ${TOKEN}`
            }
        });
        console.log("=> KẾT QUẢ GỬI TEXT:");
        console.log(JSON.stringify(textRes.data.data.messageContent, null, 2));
        console.log("\n----------------------------\n");

        // 2. TEST GỬI FILE
        console.log("2. Đang test gửi tin nhắn FILE (giả lập)...");
        const fileForm = new FormData();
        fileForm.append('to', TARGET_ID);
        
        // Tạo một file tạm để gửi
        const tempFilePath = path.join(__dirname, 'test_image_temp.png');
        fs.writeFileSync(tempFilePath, 'fake image data');
        fileForm.append('file', fs.createReadStream(tempFilePath));

        const fileRes = await axios.post(API_URL, fileForm, {
            headers: { 
                ...fileForm.getHeaders(),
                'Authorization': `Bearer ${TOKEN}`
            }
        });
        console.log("=> KẾT QUẢ GỬI FILE:");
        console.log(JSON.stringify(fileRes.data.data.messageContent, null, 2));
        
        // Xóa file tạm
        fs.unlinkSync(tempFilePath);

    } catch (error) {
        console.error("Lỗi khi chạy test:", error.response ? error.response.data : error.message);
    }
}

runTest();
