import mongoose from 'mongoose';
import chalk from 'chalk';

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(chalk.cyan.bold(`Đã kết nối MongoDB thành công: ${conn.connection.host}`));
    } catch (error) {
        console.error(chalk.red.bold(`Lỗi kết nối MongoDB: ${error.message}`));
        process.exit(1); // Dừng server nếu lỗi kết nối DB
    }
};

export default connectDB;