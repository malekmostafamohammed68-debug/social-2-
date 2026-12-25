export interface ISignupDto {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
}

export interface IConfirmEmailDto {
  email: string;
  otp: string;
}

export interface ILoginDto {
  email: string;
  password: string;
}

export interface IGmailAuthDto {
  idToken: string;
}
