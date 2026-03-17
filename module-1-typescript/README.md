# TypeScript 工程能力实战项目

## 📚 项目概述

这是一个**以实战促学**的 TypeScript 高级特性学习项目。通过构建一个企业级的 API 响应类型系统，深入掌握：

- ✅ **条件类型（Conditional Types）**
- ✅ **类型推导与 infer 关键字**
- ✅ **映射类型（Mapped Types）**
- ✅ **satisfies 操作符**
- ✅ **工程实践（严格模式、CI/CD 集成）**

## 🎯 学习路径

### 第 1 天：理论基础 + 代码示例

**文件：`src/01-conditional-types.ts`**

这个文件包含了所有核心概念的详细讲解和代码示例：

1. **条件类型基础**
   - 理解 `T extends U ? X : Y` 的含义
   - 分发特性（Distributivity）
   - 嵌套条件类型

2. **infer 关键字**
   - 从函数提取返回类型
   - 从 Promise 提取包装类型
   - 从数组提取元素类型

3. **映射类型**
   - 遍历对象的所有键
   - 使用修饰符（+/-）
   - 键重映射（Key Remapping）

4. **satisfies 操作符**
   - 验证值符合类型
   - 保持精确的字面量类型
   - 避免类型扩大

### 第 2-3 天：实战项目第一阶段

**文件：`src/02-api-response-system.ts`**

构建一个完整的 API 响应类型系统：

```typescript
// 定义 API 响应类型
interface SuccessResponse<T> {
  code: 200 | 201;
  data: T;
  message: string;
}

// 使用条件类型提取数据
type ExtractData<T> = T extends SuccessResponse<infer Data> ? Data : never;

// 使用映射类型生成客户端
type ApiClient<T> = {
  [K in keyof T]: T[K] extends SuccessResponse<infer Data>
    ? () => Promise<Data>
    : never;
};
```

**关键概念：**
- 多种状态码处理
- 自动推导响应数据结构
- 类型安全的错误处理

### 第 4-5 天：实战项目第二阶段

**文件：`src/03-exercises.ts`**

10 个循序渐进的练习题，从基础到高级：

1. 基础条件类型
2. 使用 infer 提取类型
3. 处理联合类型的分发
4. 映射类型基础
5. 映射类型 + 条件类型
6. satisfies 操作符
7. 提取 API 响应的错误信息
8. 构建 API 端点类型
9. 高级 - 条件类型的嵌套
10. 实战 - 完整的 API 类型系统

**学习方式：**
1. 先看题目和注释
2. 尝试自己实现（不看答案）
3. 对比答案，理解差异
4. 运行类型检查验证

### 第 6-7 天：真实应用

**文件：`src/04-api-client-implementation.ts`**

实现一个真实的、可用于生产环境的 API 客户端：

```typescript
// 创建 API 客户端
const api = new ApiClient('https://api.example.com');

// 获取用户 - 类型完全安全
const users = await api.users.getUsers();  // User[]
const user = await api.users.getUser(1);   // User

// 创建用户
const newUser = await api.users.createUser({
  name: 'Alice',
  email: 'alice@example.com',
  role: 'user',
});
```

**关键特性：**
- 类型安全的 HTTP 客户端
- 自动推导返回类型
- 完整的错误处理
- 泛型 API 客户端实现

### 第 8 天：类型检查与验证

**文件：`src/05-type-tests.ts`**

验证所有类型定义的正确性：

```bash
npm run type-check
```

## 🚀 快速开始

### 1. 安装依赖

```bash
cd module-1-typescript
npm install
```

### 2. 运行类型检查

```bash
npm run type-check
```

如果没有任何错误输出，说明所有的类型都是正确的！

### 3. 构建项目

```bash
npm run build
```

### 4. 监听文件变化

```bash
npm run watch
```

## 📖 学习指南

### 推荐学习顺序

1. **阅读 `01-conditional-types.ts`**
   - 理解每个概念的原理
   - 运行 `npm run type-check` 验证示例

2. **学习 `02-api-response-system.ts`**
   - 看如何将概念应用到实际项目
   - 理解每个工具类型的用途

3. **完成 `03-exercises.ts` 中的练习**
   - 先尝试自己实现
   - 对比答案，理解差异
   - 运行类型检查验证

4. **研究 `04-api-client-implementation.ts`**
   - 看如何在真实代码中使用这些类型
   - 理解 API 客户端的设计模式

5. **验证 `05-type-tests.ts`**
   - 确保所有类型都正确
   - 理解类型检查的重要性

### 关键概念速查

#### 条件类型

```typescript
// 基本形式
type IsString<T> = T extends string ? true : false;

// 与 infer 结合
type GetReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

// 分发特性
type Flatten<T> = T extends any[] ? T[0] : T;
```

#### 映射类型

```typescript
// 基本形式
type Nullable<T> = {
  [K in keyof T]: T[K] | null;
};

// 键重映射
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};
```

#### satisfies 操作符

```typescript
// 验证而不扩大类型
const config = {
  port: 3000,
  host: 'localhost',
} satisfies Record<string, string | number>;

// config.port 的类型是 3000，而不是 number
```

## 💡 实战建议

### 1. 理解"类型即集合"的心智模型

- `never` 是空集（底类型）
- `unknown` 是全集（顶类型）
- `extends` 是子集判断

### 2. 充分利用 TypeScript 的类型推导

```typescript
// ✅ 好：让 TypeScript 推导类型
const user = await api.users.getUser(1);

// ❌ 不好：手动标注类型（失去精确性）
const user: User = await api.users.getUser(1);
```

### 3. 在 CI/CD 中集成类型检查

```bash
# 在 CI/CD 流程中运行
tsc --noEmit

# 这会拦截所有的类型错误，防止合入主分支
```

### 4. 使用严格模式

在 `tsconfig.json` 中启用：

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true

  }
}
```

## 📊 项目结构

```
module-1-typescript/
├── src/
│   ├── 01-conditional-types.ts          # 理论基础 + 代码示例
│   ├── 02-api-response-system.ts        # 实战项目第一阶段
│   ├── 03-exercises.ts                  # 10 个练习题
│   ├── 04-api-client-implementation.ts  # 真实应用
│   └── 05-type-tests.ts                 # 类型检查验证
├── dist/                                # 编译输出
├── tsconfig.json                        # TypeScript 配置
├── package.json                         # 项目配置
└── README.md                            # 本文件
```

## 🎓 学习成果

完成这个项目后，你将能够：

✅ 理解条件类型的原理和应用场景
✅ 熟练使用 infer 关键字提取类型信息
✅ 使用映射类型进行批量类型转换
✅ 理解 satisfies 操作符的价值
✅ 构建类型安全的 API 客户端
✅ 在大型项目中应用 TypeScript 高级特性
✅ 在 CI/CD 中集成类型检查

## 🔗 相关资源

- [TypeScript 官方文档](https://www.typescriptlang.org/docs/)
- [TypeScript 高级类型](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)
- [TypeScript 5.0 新特性](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html)

## 📝 笔记

在学习过程中，建议记录：

1. **每个概念的核心原理**
   - 为什么需要这个特性？
   - 它解决了什么问题？

2. **实际应用场景**
   - 在什么情况下使用？
   - 有什么替代方案？

3. **常见陷阱**
   - 容易出错的地方
   - 如何避免？

4. **性能考虑**
   - 复杂的类型会影响编译速度
   - 如何优化？

## 🎯 下一步

完成这个模块后，你可以继续学习：

- **Module 2：Vite 与 Webpack** - 构建工具原理与优化
- **Module 3：微前端** - 应用分治方案
- **Module 4：性能优化** - 性能全流程管控闭环
- **Module 5：CI/CD** - 自动化流程

---

**祝你学习愉快！** 🚀

如有问题，欢迎提出。记住：**在实践中掌握细节**！
