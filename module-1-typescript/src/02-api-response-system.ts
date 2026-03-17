/**
 * 实战项目：企业级 API 响应类型系统
 * 
 * 这个文件展示如何将条件类型、infer 和映射类型结合起来
 * 构建一个真实的、可用于生产环境的 API 类型系统
 */

// ============================================
// 第一步：定义 API 响应的基础类型
// ============================================

/**
 * HTTP 状态码类型
 * 1. 成功： 200 客户端成功获取接口数据； 201 服务端成功创建资源
 * 2. 失败： 
 *  1）客户端： 400请求参数错误、401未认证、403无权限；404资源不存在
 *  2）服务端：500服务器内部错误、502网关错误、503服务不可用
 */

type HttpStatusCode = 200 | 201 | 400 | 401 | 403 | 404 | 500 | 502 | 503;

/**
 * 基础响应结构
 */
interface BaseResponse {
  code: HttpStatusCode;
  message: string;
  timestamp: number;
}

/**
 * 成功响应（2xx）
 */
interface SuccessResponse<T = any> extends BaseResponse {
  code: 200 | 201;
  data: T;
}

/**
 * 客户端错误响应（4xx）
 */
interface ClientErrorResponse extends BaseResponse {
  code: 400 | 401 | 403 | 404;
  errors?: Record<string, string | string[]>;
}

/**
 * 服务器错误响应（5xx）
 */
interface ServerErrorResponse extends BaseResponse {
  code: 500 | 502 | 503;
  error: {
    type: string;
    details?: string;
  };
}

/**
 * 所有可能的 API 响应
 */
type ApiResponse<T = any> = 
  | SuccessResponse<T>
  | ClientErrorResponse
  | ServerErrorResponse;

// ============================================
// 第二步：构建工具类型 - 提取响应数据
// ============================================

/**
 * 从响应中提取数据类型
 * 
 * 使用场景：
 * - 给定一个 API 响应类型，提取其中的数据
 * - 如果是成功响应，返回数据类型
 * - 如果是错误响应，返回 never
 */
type ExtractResponseData<T> = 
  T extends SuccessResponse<infer Data> ? Data : never;

// 测试
type UserResponseData = ExtractResponseData<SuccessResponse<{ id: number; name: string }>>;
// = { id: number; name: string }

type ErrorResponseData = ExtractResponseData<ClientErrorResponse>;
// = never

// ============================================
// 第三步：构建工具类型 - 判断响应状态
// ============================================

/**
 * 判断响应是否成功
 */
type IsSuccessResponse<T> = 
  T extends SuccessResponse ? true : false;

/**
 * 判断响应是否是客户端错误
 */
type IsClientError<T> = 
  T extends ClientErrorResponse ? true : false;

/**
 * 判断响应是否是服务器错误
 */
type IsServerError<T> = 
  T extends ServerErrorResponse ? true : false;

// ============================================
// 第四步：构建工具类型 - 获取错误信息
// ============================================

/**
 * 从错误响应中提取错误信息
 */
type ExtractErrorMessage<T> = 
  T extends ClientErrorResponse | ServerErrorResponse 
    ? T['message'] 
    : never;

// ============================================
// 第五步：映射类型实战 - 生成 API 客户端类型
// ============================================

/**
 * 定义 API 端点的响应映射
 * 
 * 这是一个真实的 API 端点定义
 */
interface UserApiEndpoints {
  'GET /users': SuccessResponse<Array<{ id: number; name: string; email: string }>>;
  'GET /users/:id': SuccessResponse<{ id: number; name: string; email: string }>;
  'POST /users': SuccessResponse<{ id: number; name: string; email: string }>;
  'PUT /users/:id': SuccessResponse<{ id: number; name: string; email: string }>;
  'DELETE /users/:id': SuccessResponse<{ success: boolean }>;
}

/**
 * 工具类型：从所有端点提取数据类型
 * 
 * 这会为每个端点生成一个对应的数据类型
 */
type ExtractEndpointData<T> = {
  [K in keyof T]: T[K] extends SuccessResponse<infer Data> ? Data : never;
};

type UserApiData = ExtractEndpointData<UserApiEndpoints>;
// {
//   'GET /users': Array<{ id: number; name: string; email: string }>;
//   'GET /users/:id': { id: number; name: string; email: string };
//   'POST /users': { id: number; name: string; email: string };
//   'PUT /users/:id': { id: number; name: string; email: string };
//   'DELETE /users/:id': { success: boolean };
// }

// ============================================
// 第六步：高级工具类型 - 处理复杂场景
// ============================================

/**
 * 工具类型：将响应转换为 Promise
 * 
 * 使用场景：API 调用通常返回 Promise
 */
type ToPromise<T> = T extends ApiResponse<infer Data>
  ? Promise<Data>
  : never;

type UserPromise = ToPromise<SuccessResponse<{ id: number }>>;
// = Promise<{ id: number }>

/**
 * 工具类型：创建一个 API 客户端的方法签名
 * 
 * 给定一个端点的响应类型，生成对应的方法签名
 */
type ApiMethod<T> = T extends SuccessResponse<infer Data>
  ? () => Promise<Data>
  : never;

/**
 * 工具类型：为所有端点生成客户端方法
 * 
 * 这是一个映射类型，为每个端点生成一个方法
 */
type ApiClient<T> = {
  [K in keyof T]: T[K] extends SuccessResponse<infer Data>
    ? () => Promise<Data>
    : never;
};

type UserApiClient = ApiClient<UserApiEndpoints>;
// {
//   'GET /users': () => Promise<Array<{ id: number; name: string; email: string }>>;
//   'GET /users/:id': () => Promise<{ id: number; name: string; email: string }>;
//   'POST /users': () => Promise<{ id: number; name: string; email: string }>;
//   'PUT /users/:id': () => Promise<{ id: number; name: string; email: string }>;
//   'DELETE /users/:id': () => Promise<{ success: boolean }>;
// }

// ============================================
// 第七步：satisfies 操作符实战
// ============================================

/**
 * 使用 satisfies 验证 API 端点定义
 * 
 * 好处：
 * 1. 验证每个端点都返回正确的响应类型
 * 2. 保持每个端点的精确类型信息
 * 3. 获得更好的类型推导和自动完成
 */

const userApiEndpoints = {
  'GET /users': {
    code: 200,
    data: [{ id: 1, name: 'Alice', email: 'alice@example.com' }],
    message: 'Success',
    timestamp: Date.now(),
  },
  'GET /users/:id': {
    code: 200,
    data: { id: 1, name: 'Alice', email: 'alice@example.com' },
    message: 'Success',
    timestamp: Date.now(),
  },
  'POST /users': {
    code: 201,
    data: { id: 2, name: 'Bob', email: 'bob@example.com' },
    message: 'Created',
    timestamp: Date.now(),
  },
} satisfies Record<string, SuccessResponse>;

// 现在 userApiEndpoints 的类型被验证，但仍保持精确的字面量类型
// 这意味着我们可以访问具体的数据值，而不是被扩大为 unknown

// ============================================
// 第八步：实战应用 - 构建真实的 API 响应处理器
// ============================================

/**
 * 一个真实的 API 响应处理函数
 * 
 * 这个函数展示了如何使用这些类型来构建类型安全的 API 处理逻辑
 */

function handleApiResponse<T extends ApiResponse>(
  response: T
): T extends SuccessResponse<infer Data> ? Data : undefined {
  if (response.code === 200 || response.code === 201) {
    // TypeScript 知道这里 response 是 SuccessResponse
    return (response as SuccessResponse).data as any;
  }
  return undefined as any;
}

/**
 * 一个更高级的 API 响应处理器
 * 
 * 使用条件类型来处理不同的响应类型
 */
function processApiResponse<T extends ApiResponse>(
  response: T,
  onSuccess: (data: ExtractResponseData<T>) => void,
  onError: (message: string) => void
): void {
  if (response.code === 200 || response.code === 201) {
    const successResponse = response as SuccessResponse;
    onSuccess(successResponse.data as ExtractResponseData<T>);
  } else {
    const errorResponse = response as ClientErrorResponse | ServerErrorResponse;
    onError(errorResponse.message);
  }
}

// ============================================
// 第九步：const 类型参数（TS 5.0+）
// ============================================

/**
 * const 类型参数提高了类型推导的精确性
 * 
 * 在 TS 5.0 之前，泛型推导倾向于更宽泛的类型
 * 在 TS 5.0+，可以使用 const 修饰符来获得更精确的推导
 */

// 不使用 const（推导为 string[]）
function createArray1<T>(item: T) {
  return [item];
}
const arr1 = createArray1('hello');  // string[]

// 使用 const（推导为 readonly ['hello']）
function createArray2<const T>(item: T) {
  return [item] as const;
}
const arr2 = createArray2('hello');  // readonly ['hello']

/**
 * 在 API 类型系统中应用 const 类型参数
 */
function defineApiEndpoint<const T extends ApiResponse>(
  response: T
): T {
  return response;
}

const userEndpoint = defineApiEndpoint({
  code: 200,
  data: { id: 1, name: 'Alice' },
  message: 'Success',
  timestamp: Date.now(),
} satisfies SuccessResponse<{ id: number; name: string }>);

// userEndpoint 的类型保持精确，而不是被扩大

export {
  HttpStatusCode,
  BaseResponse,
  SuccessResponse,
  ClientErrorResponse,
  ServerErrorResponse,
  ApiResponse,
  ExtractResponseData,
  IsSuccessResponse,
  IsClientError,
  IsServerError,
  ExtractErrorMessage,
  ExtractEndpointData,
  ToPromise,
  ApiMethod,
  ApiClient,
  handleApiResponse,
  processApiResponse,
  defineApiEndpoint,
};
