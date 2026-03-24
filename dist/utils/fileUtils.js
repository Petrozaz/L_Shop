"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.readDataFile = readDataFile;
exports.writeDataFile = writeDataFile;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const DATA_DIR = path_1.default.join(__dirname, '../data');
async function readDataFile(filename) {
    const filePath = path_1.default.join(DATA_DIR, filename);
    try {
        const data = await promises_1.default.readFile(filePath, 'utf-8');
        return JSON.parse(data);
    }
    catch (error) {
        // Если файл не существует, создаем пустой массив
        await writeDataFile(filename, []);
        return [];
    }
}
async function writeDataFile(filename, data) {
    const filePath = path_1.default.join(DATA_DIR, filename);
    await promises_1.default.writeFile(filePath, JSON.stringify(data, null, 2));
}
