import type {
  SuccessResponse,
  ClientErrorResponse,
  ServerErrorResponse,
  ApiResponse,
  ExtractResponseData,
} from './02-api-response-system';

// ==================
// 1. 定义业务数据类型
// ==================
interface User {
  id: string,
  name: string,
  email: string,
  role: 'admin' | 'user' | 'guest',
  createdAt: string
}
interface Post {
  id: string,
  title: string,
  content: string,
  authorId: string,
  createdAt: string,
  updatedAt: string
}
interface Comment {
  id: string,
  content: string,
  authorId: string,
  postId: string,
  createdAt: string,
}
// ============================================
// 2：定义 API 端点响应类型
// ============================================
interface UserApiEndpoints {
  'GET /api/users': SuccessResponse<User[]>,
  'GET /api/user/:id': SuccessResponse<User>,
  'POST /api/users': SuccessResponse<User>,
  'PUT /api/users': SuccessResponse<User>,
  'DELETE /api/user/:id': SuccessResponse<{ success: boolean }>
}
interface CommentApiEndpoints {
  'GET /api/comments': SuccessResponse<Comment[]>,
  'GET /api/comment/:postId/comments': SuccessResponse<Comment[]>,
  'POST /api/comments': SuccessResponse<Comment>,
  'PUT /api/comments': SuccessResponse<Comment>,
  'DELETE /api/comment/:id': SuccessResponse<{ success: boolean }>
}
interface PostApiEndpoints {
  'GET /api/posts': SuccessResponse<Post[]>,
  'GET /api/post/:id': SuccessResponse<Post>,
  'POST /api/post/:id': SuccessResponse<Post>,
  'PUT /api/posts': SuccessResponse<Post>,
  'DELETE /api/post/:id': SuccessResponse<{ success: boolean }>
}
// ============================================
// 第三步：构建工具类型
// ============================================
type ExtractEndpointData<T> = {
  [K in keyof T]: T[K] extends SuccessResponse<infer Data> ? Data : never
}
type ApiClientMethods<T> = {
  [K in keyof T]: T[K] extends SuccessResponse<infer Data> ? (params?: Record<string, any>) => Promise<Data> : never
}
type ExtractPath<T> = T extends `${infer Methhod} ${infer Path}` ? Path : never
type ExtractMethod<T> = T extends `${infer Method} ${infer Path}` ? Method : never
// ============================================
// 第4步：实现客户端连接
// ============================================
class HttpClient {
  private baseUrl: string;
  private headers: Record<string, string>;
  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
    this.headers = {
      'Content-Type': 'applicaton/json'
    }
  }


  // token
  setAuthToken(token: string): void {
    this.headers['Authorization'] = `Bearer ${token}`
  }
  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      throw new Error(`Http Error: ${response.status}`)
    }
    const data = response.json()
    return data as T
  }
  async get<T>(path: string, params?: Record<string, any>): Promise<T> {
    const url = new URL(path, this.baseUrl)
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, String(value))
      })
    }
    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: this.headers
    })
    return this.handleResponse<T>(res)
  }
  async post<T>(path: string, data?: Record<string, any>): Promise<T> {
    const url = new URL(path, this.baseUrl)
    const res = await fetch(url.toString(), {
      method: 'POST',
      headers: this.headers,
      body: data ? JSON.stringify(data) : undefined
    })
    return this.handleResponse<T>(res)
  }
  async put<T>(path: string, data?: Record<string, any>): Promise<T> {
    const url = new URL(path, this.baseUrl)
    const res = await fetch(url.toString(),
      {
        method: 'PUT',
        headers: this.headers,
        body: data ? JSON.stringify(data) : undefined
      })
    return this.handleResponse<T>(res)
  }
  async delete<T>(path: string): Promise<T> {
    const url = new URL(path, this.baseUrl)
    const res = await fetch(url.toString(),
      {
        method: 'PUT',
        headers: this.headers,
      })
    return this.handleResponse<T>(res)
  }
}
// ============================================
// 第五步：实现类型安全的 API 客户端
// ============================================
class UserApiClient {
  private http: HttpClient
  constructor(http: HttpClient) {
    this.http = http
  }
  // get all users
  async getUsers(): Promise<ExtractResponseData<UserApiEndpoints['GET /api/users']>> {
    return this.http.get('/api/users')
  }
  // get one user
  async getUser(id: string): Promise<ExtractResponseData<UserApiEndpoints['GET /api/user/:id']>> {
    return this.http.get(`/api/user/${id}`)
  }
  // create user
  async createUser(data: Omit<User, 'id' | 'createdAt'>): Promise<ExtractResponseData<UserApiEndpoints['POST /api/users']>> {
    return this.http.post(`/api/users`, data)
  }
  // delete user
  async deleteUser(id: string): Promise<ExtractResponseData<UserApiEndpoints['DELETE /api/user/:id']>> {
    return this.http.delete(`/api/user/${id}`)
  }
}
class PostApiClient {
  private http: HttpClient
  constructor(http: HttpClient) {
    this.http = http
  }
  // get all post
  async getPosts(): Promise<ExtractResponseData<PostApiEndpoints['GET /api/posts']>> {
    return this.http.get('/api/posts')
  }
  // get one post
  async getPost(id: string): Promise<ExtractResponseData<PostApiEndpoints['GET /api/post/:id']>> {
    return this.http.get(`/api/post/${id}`)
  }
  // create post
  async createPost(id: string): Promise<ExtractResponseData<PostApiEndpoints['POST /api/post/:id']>> {
    return this.http.post(`/api/post/${id}`)
  }
  // delete post
  async deletePost(id: string): Promise<ExtractResponseData<PostApiEndpoints['DELETE /api/post/:id']>> {
    return this.http.delete(`/api/post/${id}`)
  }
}
class CommentApiClient {
  private http: HttpClient
  constructor(http: HttpClient) {
    this.http = http
  }
  // get all Comment
  async getComments(id: string): Promise<ExtractResponseData<CommentApiEndpoints['GET /api/comments']>> {
    return this.http.get('/api/Comments')
  }
  // get one Comment
  async getPostComments(postId: string): Promise<ExtractResponseData<CommentApiEndpoints['GET /api/comment/:postId/comments']>> {
    return this.http.get(`/api/Comment/${postId}/comments`)
  }
  // create Comment
  async createComment(data: Record<string, any>): Promise<ExtractResponseData<CommentApiEndpoints['POST /api/comments']>> {
    return this.http.post(`/api/Comments`, data)
  }
  // delete Comment
  async deleteComment(id: string): Promise<ExtractResponseData<CommentApiEndpoints['DELETE /api/comment/:id']>> {
    return this.http.delete(`/api/Comment/${id}`)
  }
}
class ApiClient {
  private http: HttpClient;
  public users: UserApiClient;
  public posts: PostApiClient;
  public comments: CommentApiClient;

  constructor(baseUrl: string) {
    this.http = new HttpClient(baseUrl);
    this.users = new UserApiClient(this.http);
    this.comments = new CommentApiClient(this.http);
    this.posts = new PostApiClient(this.http);
  }

  setAuthToken(token: string): void {
    this.http.setAuthToken(token)
  }
}

// ==========
// 使用类型安全的API客户端
// ==========
async function demonstrateApiClient(): Promise<void> {
  // 创建 API 客户端
  const api = new ApiClient('https://api.example.com');

  // 设置认证令牌
  api.setAuthToken('your-token-here');

  // 获取所有用户
  // users 的类型自动推导为 User[]
  const users = await api.users.getUsers();
  console.log('Users:', users);

  // 获取单个用户
  // user 的类型自动推导为 User
  const user = await api.users.getUser('1');
  console.log('User:', user);
  console.log('User name:', user.name);  // ✅ 类型安全，自动完成

  // 创建用户
  // newUser 的类型自动推导为 User
  const newUser = await api.users.createUser({
    name: 'Alice',
    email: 'alice@example.com',
    role: 'user',
  });
  console.log('New user:', newUser);

  // 获取所有文章
  // posts 的类型自动推导为 Post[]
  const posts = await api.posts.getPosts();
  console.log('Posts:', posts);

  // 获取文章的评论
  // comments 的类型自动推导为 Comment[]
  const comments = await api.comments.getPostComments('1');
  console.log('Comments:', comments);

  // 创建评论
  // newComment 的类型自动推导为 Comment
  const newComment = await api.comments.createComment({
    content: 'Great post!',
    postId: 1,
    authorId: 1,
  });
  console.log('New comment:', newComment);
}
class GenericApiClient<T extends Record<string, SuccessResponse<any>>> {
  private http: HttpClient;

  constructor(baseUrl: string) {
    this.http = new HttpClient(baseUrl);
  }

  /**
   * 通用的 GET 方法
   * 
   * 类型参数 K 必须是 T 的键
   * 返回类型自动推导为对应端点的数据类型
   */
  async get<K extends keyof T>(
    endpoint: K,
    params?: Record<string, any>
  ): Promise<ExtractResponseData<T[K]>> {
    const path = String(endpoint);
    return this.http.get(path, params);
  }

  /**
   * 通用的 POST 方法
   */
  async post<K extends keyof T>(
    endpoint: K,
    data?: Record<string, any>
  ): Promise<ExtractResponseData<T[K]>> {
    const path = String(endpoint);
    return this.http.post(path, data);
  }

  /**
   * 通用的 PUT 方法
   */
  async put<K extends keyof T>(
    endpoint: K,
    data?: Record<string, any>
  ): Promise<ExtractResponseData<T[K]>> {
    const path = String(endpoint);
    return this.http.put(path, data);
  }

  /**
   * 通用的 DELETE 方法
   */
  async delete<K extends keyof T>(
    endpoint: K
  ): Promise<ExtractResponseData<T[K]>> {
    const path = String(endpoint);
    return this.http.delete(path);
  }
}

// 使用泛型 API 客户端
const userApiClient = new GenericApiClient<Record<string, SuccessResponse<any>>>('https://api.example.com');

// 类型完全安全
// const users = await userApiClient.get('GET /api/users');  // ✅ 正确
// const users = await userApiClient.get('GET /api/posts');  // ❌ 类型错误

export {
  User,
  Post,
  Comment,
  UserApiEndpoints,
  PostApiEndpoints,
  CommentApiEndpoints,
  HttpClient,
  UserApiClient,
  PostApiClient,
  CommentApiClient,
  ApiClient,
  GenericApiClient,
  demonstrateApiClient,
};
