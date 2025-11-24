export interface ApiResponse<T = any> {
  statusMessage: string;
  data: T;
}

export interface ErrorWithMessage {
  message: string;
}
