"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCurrentUser = exports.logout = exports.login = exports.register = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const uuid_1 = require("uuid");
const fileUtils_1 = require("../utils/fileUtils");
const JWT_SECRET = 'your-secret-key-change-this';
const register = async (req, res) => {
    try {
        const { email, password, name, phone } = req.body;
        // Валидация
        if (!email || !password || !name) {
            res.status(400).json({ error: 'Email, пароль и имя обязательны' });
            return;
        }
        const users = await (0, fileUtils_1.readDataFile)('users.json');
        // Проверка существующего пользователя
        const existingUser = users.find(u => u.email === email);
        if (existingUser) {
            res.status(400).json({ error: 'Пользователь с таким email уже существует' });
            return;
        }
        // Хеширование пароля
        const hashedPassword = await bcrypt_1.default.hash(password, 10);
        const newUser = {
            id: (0, uuid_1.v4)(),
            email,
            password: hashedPassword,
            name,
            phone: phone || '',
            createdAt: new Date().toISOString(),
            cart: []
        };
        users.push(newUser);
        await (0, fileUtils_1.writeDataFile)('users.json', users);
        // Создание JWT токена
        const token = jsonwebtoken_1.default.sign({ userId: newUser.id }, JWT_SECRET, { expiresIn: '10m' });
        // Установка HTTP-only куки
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 10 * 60 * 1000 // 10 минут
        });
        res.status(201).json({
            message: 'Регистрация успешна',
            user: { id: newUser.id, email: newUser.email, name: newUser.name }
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};
exports.register = register;
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).json({ error: 'Email и пароль обязательны' });
            return;
        }
        const users = await (0, fileUtils_1.readDataFile)('users.json');
        const user = users.find(u => u.email === email);
        if (!user) {
            res.status(401).json({ error: 'Неверный email или пароль' });
            return;
        }
        const isPasswordValid = await bcrypt_1.default.compare(password, user.password);
        if (!isPasswordValid) {
            res.status(401).json({ error: 'Неверный email или пароль' });
            return;
        }
        const token = jsonwebtoken_1.default.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '10m' });
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 10 * 60 * 1000
        });
        res.json({
            message: 'Вход выполнен успешно',
            user: { id: user.id, email: user.email, name: user.name }
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};
exports.login = login;
const logout = (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Выход выполнен успешно' });
};
exports.logout = logout;
const getCurrentUser = async (req, res) => {
    try {
        if (!req.userId) {
            res.status(401).json({ error: 'Не авторизован' });
            return;
        }
        const users = await (0, fileUtils_1.readDataFile)('users.json');
        const user = users.find(u => u.id === req.userId);
        if (!user) {
            res.status(404).json({ error: 'Пользователь не найден' });
            return;
        }
        res.json({
            id: user.id,
            email: user.email,
            name: user.name,
            phone: user.phone
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
};
exports.getCurrentUser = getCurrentUser;
