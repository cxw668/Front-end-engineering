/**
 * 实战练习：API 响应类型系统
 * 
 * 这个文件包含一系列练习题，帮助你深入理解条件类型、infer 和映射类型
 * 
 * 学习方式：
 * 1. 先看题目和注释
 * 2. 尝试自己实现（不看答案）
 * 3. 对比答案，理解差异
 * 4. 运行类型检查验证
 */

import type {
  SuccessResponse,
  ClientErrorResponse,
  ServerErrorResponse,
  ApiResponse,
  ExtractResponseData,
} from './02-api-response-system';

// ============================================
// 练习 1：基础条件类型
// ============================================

/**
 * 题目：实现一个工具类型 `IsArray<T>`
 * 
 * 要求：
 * - 如果 T 是数组，返回 true
 * - 否则返回 false
 * 
 * 示例：
 * IsArray<number[]> // true
 * IsArray<string> // false
 * IsArray<Array<any>> // true
 */
// 你的答案：
type IsArray<T> = T extends any[] ? true : false;

// 验证
type Test1_1 = IsArray<number[]>;  // 应该是 true
type Test1_2 = IsArray<string>;    // 应该是 false
type Test1_3 = IsArray<Array<any>>; // 应该是 true

// ============================================
// 练习 2：使用 infer 提取类型
// ============================================

/**
 * 题目：实现一个工具类型 `GetArrayElement<T>`
 * 
 * 要求：
 * - 如果 T 是数组，提取数组元素的类型
 * - 否则返回 never
 * 
 * 示例：
 * GetArrayElement<string[]> // string
 * GetArrayElement<Array<number>> // number
 * GetArrayElement<string> // never
 */

// 你的答案：
type GetArrayElement<T> = T extends (infer E)[] ? E : never;

// 验证
type Test2_1 = GetArrayElement<string[]>;  // 应该是 string
type Test2_2 = GetArrayElement<Array<number>>; // 应该是 number
type Test2_3 = GetArrayElement<string>;    // 应该是 never

// ============================================
// 练习 3：处理联合类型的分发
// ============================================

/**
 * 题目：实现一个工具类型 `Flatten<T>`
 * 
 * 要求：
 * - 如果 T 是数组，返回数组元素类型
 * - 如果 T 是联合类型，对每个成员应用相同的逻辑（分发特性）
 * 
 * 示例：
 * Flatten<string[]> // string
 * Flatten<number[]> // number
 * Flatten<string[] | number[]> // string | number
 */

// 你的答案：
type Flatten<T> = T extends any[] ? T[0] : T;

// 验证
type Test3_1 = Flatten<string[]>;  // 应该是 string
type Test3_2 = Flatten<number[]>;  // 应该是 number
type Test3_3 = Flatten<string[] | number[]>; // 应该是 string | number

// ============================================
// 练习 4：映射类型基础
// ============================================

/**
 * 题目：实现一个工具类型 `Nullable<T>`
 * 
 * 要求：
 * - 将对象 T 的所有属性变为可以是 null
 * - 使用映射类型
 * 
 * 示例：
 * Nullable<{ name: string; age: number }>
 * // { name: string | null; age: number | null }
 */

// 你的答案：
type Nullable<T> = {
  [K in keyof T]: T[K] | null
};

// 验证
interface User {
  name: string;
  age: number;
  email: string;
}

type NullableUser = Nullable<User>;
// 应该是 { name: string | null; age: number | null; email: string | null }

// ============================================
// 练习 5：映射类型 + 条件类型
// ============================================

/**
 * 题目：实现一个工具类型 `Getters<T>`
 * 
 * 要求：
 * - 为对象 T 的每个属性创建一个 getter 方法
 * - 方法名应该是 `get` + 属性名（首字母大写）
 * - 方法返回对应属性的值
 * 
 * 示例：
 * Getters<{ name: string; age: number }>
 * // { getName: () => string; getAge: () => number }
 */
// 你的答案：
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]:() => T[K]
}
// 验证
type UserGetters = Getters<User>;
// 应该是 { getName: () => string; getAge: () => number; getEmail: () => string }

// ============================================
// 练习 6：satisfies 操作符
// ============================================

/**
 * 题目：使用 satisfies 验证以下对象
 * 
 * 要求：
 * - 验证对象符合 Record<string, string | number> 类型
 * - 保持对象的精确字面量类型
 * 
 * 示例：
 * const config = { port: 3000, host: 'localhost' } satisfies Record<string, string | number>;
 * // config.port 的类型应该是 3000，而不是 number
 */

// 你的答案：
const config = {
  port: 3000,
  host: 'localhost',
  timeout: 5000,
} satisfies Record<string, string | number>;

// 验证：config.port 的类型应该是 3000（字面量类型）
// 而不是 number

// ============================================
// 练习 7：实战 - 提取 API 响应的错误信息
// ============================================

/**
 * 题目：实现一个工具类型 `GetErrorMessage<T>`
 * 
 * 要求：
 * - 如果 T 是成功响应，返回 never
 * - 如果 T 是错误响应，返回错误信息的类型
 * - 如果 T 是联合类型，应用分发特性
 * 
 * 示例：
 * GetErrorMessage<SuccessResponse<User>> // never
 * GetErrorMessage<ClientErrorResponse> // string
 * GetErrorMessage<SuccessResponse<User> | ClientErrorResponse> // string
 */

// 你的答案：
type GetErrorMessage<T> = T extends SuccessResponse
  ? never : T extends ClientErrorResponse | ServerErrorResponse
  ? T['message'] : never;
// 验证
type Test7_1 = GetErrorMessage<SuccessResponse<{ id: number }>>;  // never
type Test7_2 = GetErrorMessage<ClientErrorResponse>;  // string
type Test7_3 = GetErrorMessage<SuccessResponse<{ id: number }> | ClientErrorResponse>; // string

// ============================================
// 练习 8：实战 - 构建 API 端点类型
// ============================================

/**
 * 题目：定义一个 API 端点映射，并使用映射类型生成客户端方法
 * 
 * 要求：
 * 1. 定义至少 3 个 API 端点（使用 SuccessResponse）
 * 2. 实现一个工具类型 `GenerateClient<T>`，为每个端点生成一个异步方法
 * 3. 方法应该返回对应的数据类型
 * 
 * 示例：
 * interface PostApi {
 *   'GET /posts': SuccessResponse<Post[]>;
 *   'GET /posts/:id': SuccessResponse<Post>;
 * }
 * 
 * GenerateClient<PostApi>
 * // {
 * //   'GET /posts': () => Promise<Post[]>;
 * //   'GET /posts/:id': () => Promise<Post>;
 * // }
 */

// 你的答案：

interface Post {
  id: number;
  title: string;
  content: string;
  author: string;
}

interface PostApiEndpoints {
  'GET /posts': SuccessResponse<Post[]>;
  'GET /posts/:id': SuccessResponse<Post>;
  'POST /posts': SuccessResponse<Post>;
  'DELETE /posts/:id': SuccessResponse<{ success: boolean }>;
}

type GenerateClient<T> = {
  [K in keyof T]: T[K] extends SuccessResponse<infer Data>
    ? () => Promise<Data>
    : never;
};

type PostApiClient = GenerateClient<PostApiEndpoints>;
// 应该是：
// {
//   'GET /posts': () => Promise<Post[]>;
//   'GET /posts/:id': () => Promise<Post>;
//   'POST /posts': () => Promise<Post>;
//   'DELETE /posts/:id': () => Promise<{ success: boolean }>;
// }

// ============================================
// 练习 9：高级 - 条件类型的嵌套
// ============================================

/**
 * 题目：实现一个工具类型 `DeepUnwrap<T>`
 * 
 * 要求：
 * - 如果 T 是 Promise，提取其内部类型，然后递归处理
 * - 如果 T 是数组，提取元素类型，然后递归处理
 * - 否则返回 T
 * 
 * 示例：
 * DeepUnwrap<Promise<string[]>> // string
 * DeepUnwrap<Promise<Promise<number>>> // number
 * DeepUnwrap<string> // string
 */

// 你的答案：
type DeepUnwrap<T> = T extends Promise<infer U> ? DeepUnwrap<U> : 
T extends (infer U)[] ? DeepUnwrap<U> : T

// 验证
type Test9_1 = DeepUnwrap<Promise<string[]>>;  // string
type Test9_2 = DeepUnwrap<Promise<Promise<number>>>; // number
type Test9_3 = DeepUnwrap<string>;  // string

// ============================================
// 练习 10：实战 - 完整的 API 类型系统
// ============================================

/**
 * 题目：构建一个完整的 API 类型系统
 * 
 * 要求：
 * 1. 定义一个 API 端点映射（至少 5 个端点）
 * 2. 实现以下工具类型：
 *    - ExtractAllData: 提取所有端点的数据类型
 *    - GenerateApiClient: 生成 API 客户端类型
 *    - GetEndpointByPath: 根据路径获取端点的响应类型
 * 3. 使用 satisfies 验证端点定义
 * 
 * 这是一个综合性的练习，结合了所有之前学到的概念
 */

// 你的答案：

interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
}

interface ProductApiEndpoints {
  'GET /products': SuccessResponse<Product[]>;
  'GET /products/:id': SuccessResponse<Product>;
  'POST /products': SuccessResponse<Product>;
  'PUT /products/:id': SuccessResponse<Product>;
  'DELETE /products/:id': SuccessResponse<{ success: boolean }>;
  'GET /products/search': SuccessResponse<Product[]>;
}

// 工具类型 1：提取所有端点的数据
type ExtractAllData<T> = {
  [K in keyof T]: T[K] extends SuccessResponse<infer Data> ? Data : never;
};

// 工具类型 2：生成 API 客户端
type GenerateApiClient<T> = {
  [K in keyof T]: T[K] extends SuccessResponse<infer Data>
    ? (params?: any) => Promise<Data>
    : never;
};

// 工具类型 3：根据路径获取端点响应类型
type GetEndpointByPath<T, Path extends keyof T> = T[Path];

// 验证
type ProductApiData = ExtractAllData<ProductApiEndpoints>;
type ProductApiClient = GenerateApiClient<ProductApiEndpoints>;
type GetProductsResponse = GetEndpointByPath<ProductApiEndpoints, 'GET /products'>;

// 使用 satisfies 验证端点定义
const productApiEndpoints = {
  'GET /products': {
    code: 200,
    data: [{ id: 1, name: 'Product 1', price: 99.99, stock: 10 }],
    message: 'Success',
    timestamp: Date.now(),
  },
  'GET /products/:id': {
    code: 200,
    data: { id: 1, name: 'Product 1', price: 99.99, stock: 10 },
    message: 'Success',
    timestamp: Date.now(),
  },
} satisfies Record<string, SuccessResponse>;

// ============================================
// 总结：你现在已经掌握了
// ============================================

/**
 * ✅ 条件类型（Conditional Types）
 *    - 基本语法：T extends U ? X : Y
 *    - 分发特性：作用于联合类型时自动分发
 *    - 嵌套条件类型：处理复杂的类型转换
 * 
 * ✅ 类型推导与 infer
 *    - 从函数提取返回类型
 *    - 从 Promise 提取包装类型
 *    - 从数组提取元素类型
 * 
 * ✅ 映射类型（Mapped Types）
 *    - 遍历对象的所有键
 *    - 使用修饰符（+/-）添加或删除属性
 *    - 键重映射（Key Remapping）
 * 
 * ✅ satisfies 操作符
 *    - 验证值符合类型
 *    - 保持精确的字面量类型
 *    - 避免类型扩大（widening）
 * 
 * ✅ 实战应用
 *    - 构建 API 响应类型系统
 *    - 生成 API 客户端类型
 *    - 处理复杂的类型转换
 */

export {
  IsArray,
  GetArrayElement,
  Flatten,
  Nullable,
  Getters,
  GetErrorMessage,
  GenerateClient,
  DeepUnwrap,
  ExtractAllData,
  GenerateApiClient,
  GetEndpointByPath,
};
