# 使用官方Node.js运行时作为构建环境
FROM node:18-alpine AS builder

# 设置工作目录
WORKDIR /app

# 复制package.json并安装依赖
COPY package*.json ./
RUN npm install

# 复制应用源代码
COPY . .

# 构建应用
RUN npm run build

# 生产环境 - 使用Nginx提供静态文件服务
FROM nginx:alpine

# 复制构建好的应用到nginx目录
COPY --from=builder /app/build /usr/share/nginx/html

# 复制nginx配置
COPY nginx.conf /etc/nginx/nginx.conf

# 暴露端口
EXPOSE 80

# 启动nginx
CMD ["nginx", "-g", "daemon off;"]