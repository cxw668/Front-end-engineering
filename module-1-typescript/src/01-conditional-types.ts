/**
 * 第一阶段：条件类型 + infer 实战
 * 
 * 目标：构建一个通用的 API 响应类型系统
 * 支持多种状态码和自动推导响应数据结构
 */

// ============================================
// 第一步：理解条件类型的基础
// ============================================

/**
 * 条件类型的基本形式：T extends U ? X : Y
 * 
 * 含义：
 * - 如果类型 T 是类型 U 的子集，则返回 X
 * - 否则返回 Y
 * 
 * 这就像 JavaScript 的三元运算符，但在类型层面
 */

// 示例 1：判断是否是字符串
type IsString<T> = T extends string ? true : false;

type Test1 = IsString<"hello">;  // true
type Test2 = IsString<123>;      // false

// ============================================
// 第二步：infer 关键字 - 从类型中提取信息
// ============================================

/**
 * infer 的作用：在条件类型中声明一个待推断的类型变量
 * 
 * 常见用途：
 * 1. 从函数中提取返回类型
 * 2. 从 Promise 中提取包装的类型
 * 3. 从数组中提取元素类型
 */

// 示例 2：提取函数的返回类型
type GetReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

type FuncReturnType = GetReturnType<() => string>;  // string
type NumFuncReturnType = GetReturnType<() => number>;  // number

// 示例 3：从 Promise 中提取类型
type Unwrap<T> = T extends Promise<infer U> ? U : T;

type PromiseString = Unwrap<Promise<string>>;  // string
type PlainNumber = Unwrap<number>;  // number

// ============================================
// 第三步：实战 - 构建 API 响应类型系统
// ============================================

/**
 * 定义 API 响应的基础结构
 * 
 * 不同的状态码返回不同的数据结构：
 * - 200: 成功，返回数据
 * - 400: 客户端错误，返回错误信息
 * - 401: 未授权，返回错误信息
 * - 500: 服务器错误，返回错误信息
 */

// 定义各种状态码的响应类型
interface SuccessResponse<T> {
  code: 200;
  data: T;
  message: string;
}

interface BadRequestResponse {
  code: 400;
  message: string;
  errors: Record<string, string>;
}

interface UnauthorizedResponse {
  code: 401;
  message: string;
}

interface ServerErrorResponse {
  code: 500;
  message: string;
  error: string;
}
// 上述定义可以统一错误类型
interface ErrorResponse {
  message: string;
}

interface BadRequestResponse extends ErrorResponse {
  code: 400;
  errors: Record<string, string>;
}

interface UnauthorizedResponse extends ErrorResponse {
  code: 401;
}

interface ServerErrorResponse extends ErrorResponse {
  code: 500;
  error: string;
}
// 企业实践
// interface ApiResponse<T> {
//   code: number;
//   data?: T;
//   message: string;
//   errors?: Record<string, string>;
// }

// 联合所有可能的响应类型
// 自动根据code属性推断是那种响应类型
type ApiResponse<T> = 
  | SuccessResponse<T>
  | BadRequestResponse
  | UnauthorizedResponse
  | ServerErrorResponse;

// ============================================
// 第四步：使用条件类型提取响应数据
// ============================================

/**
 * 现在我们要实现一个工具类型：
 * 给定一个 ApiResponse，提取其中的数据类型
 * 
 * 例如：
 * - 如果是 SuccessResponse<User>，提取 User
 * - 如果是其他响应，提取 never（表示没有数据）
 */

type ExtractData<T> = T extends SuccessResponse<infer Data> ? Data : never;

// 测试
type UserData = ExtractData<SuccessResponse<{ id: number; name: string }>>;
// UserData = { id: number; name: string }

type ErrorData = ExtractData<BadRequestResponse>;
// ErrorData = never

// ============================================
// 第五步：处理联合类型的分发特性
// ============================================

/**
 * 条件类型的分发特性（Distributivity）：
 * 当条件类型作用于联合类型时，它会自动分发
 * 
 * 例如：
 * ExtractData<SuccessResponse<User> | BadRequestResponse>
 * 会变为：
 * ExtractData<SuccessResponse<User>> | ExtractData<BadRequestResponse>
 * = User | never
 * = User
 */

type Response1 = SuccessResponse<{ id: number }>;
type Response2 = BadRequestResponse;
type UnionResponse = Response1 | Response2;

type ExtractedData = ExtractData<UnionResponse>;
// ExtractedData = { id: number } | never = { id: number }

// ============================================
// 第六步：映射类型 - 批量转换类型
// ============================================

/**
 * 映射类型允许你遍历一个类型的所有键，并创建新类型
 * 
 * 语法：{ [K in Keys]: ValueType }
 * 
 * 这就像在类型层面进行"循环"
 */

// 示例：将所有属性变为可选
type Partial<T> = {
  [K in keyof T]?: T[K];
};

// 示例：将所有属性变为只读
type Readonly<T> = {
  readonly [K in keyof T]: T[K];
};

// 示例：为所有属性添加 getter 方法
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

interface User {
  id: number;
  name: string;
  email: string;
}

type UserGetters = Getters<User>;
// {
//   getId: () => number;
//   getName: () => string;
//   getEmail: () => string;
// }

// ============================================
// 第七步：实战 - 自动生成 API 客户端类型
// ============================================

/**
 * 现在我们要实现一个强大的工具：
 * 给定一个 API 端点的响应类型，自动生成客户端代码的类型
 */

// 定义 API 端点的响应映射
interface ApiEndpoints {
  '/users': SuccessResponse<{ id: number; name: string }>;
  '/posts': SuccessResponse<{ id: number; title: string; content: string }[]>;
  '/auth/login': SuccessResponse<{ token: string }>;
}

// 工具类型：提取所有端点的数据类型
type ExtractAllData<T> = {
  [K in keyof T]: T[K] extends SuccessResponse<infer Data> ? Data : never;
};

type AllEndpointData = ExtractAllData<ApiEndpoints>;
// {
//   '/users': { id: number; name: string };
//   '/posts': { id: number; title: string; content: string }[];
//   '/auth/login': { token: string };
// }

// ============================================
// 第八步：satisfies 操作符 - 验证而不扩大类型
// ============================================

/**
 * satisfies 的核心价值：
 * 验证一个值是否符合某个类型，同时保留该值最精确的推导类型
 * 
 * 对比：
 * - 直接标注类型：会导致类型扩大（widening）
 * - 使用 satisfies：保持精确的字面量类型
 */

// 不使用 satisfies（类型会扩大）
const config1: Record<string, string | number> = {
  port: 3000,
  host: 'localhost',
};
// config1.port 的类型是 string | number，失去了 3000 的精确信息

// 使用 satisfies（保持精确类型）
const config2 = {
  port: 3000,
  host: 'localhost',
} satisfies Record<string, string | number>;
// config2.port 的类型仍然是 3000（字面量类型）

// 实战应用：API 响应验证
const userResponse = {
  code: 200,
  data: { id: 1, name: 'Alice' },
  message: 'Success',
} satisfies SuccessResponse<{ id: number; name: string }>;

// userResponse.data 的类型仍然是 { id: number; name: string }
// 而不是被扩大为 unknown

export {
  IsString,
  GetReturnType,
  Unwrap,
  ApiResponse,
  ExtractData,
  Partial,
  Readonly,
  Getters,
  ExtractAllData,
};
