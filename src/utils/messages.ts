export const authMessages = {
  loginSuccess: 'Login successful',
  loginFailed: 'Invalid email or password',
  signupSuccess: 'Signup successful',
  verifyOTPSuccess: 'OTP verified successful',
  signupFailed: 'Signup failed',
  logoutSuccess: 'Logout successful',
  tokenExpired: 'Authentication token expired',
  verifyOTPFailed: 'OTP not match',
  ForgotPasswordFailed: 'ForgotPassword Failed',
  passwordResetRequested: 'Password reset link sent to your email',
  passwordResetSuccess: 'Password has been reset successfully',
  passwordResetInitiated: 'Password reset initiated',
  passwordSentEmail: 'Password reset link sent successfully',
  passwordResetFailed: 'Password reset failed',
  operationLogin: 'Login',
  errorMessage: {
    noUserFound: 'No user found with this email',
    passwordIsRequired: 'Password is required',
    passwordLengthMessage: (length: number, status: string) =>
      `Password must be at least ${length} characters ${status}`,
    authBadRequestMessage: (remainingMinutes: number) =>
      `Password reset link already requested. Please try again after ${remainingMinutes} minutes.`,
    otpGenerated: 'OTP generated successfully',
    tokenExpiredError: 'Invalid or expired reset token',
    resetTokenExpiredError: 'Reset token has expired',
    resetTokenMissingInHeader: 'Reset token missing in header',
    resetPasswordFailed: 'Reset password failed',
  },
};

export const commonMessages = {
  emailRequired: 'Email is required',
  isEmail: 'Invalid email format',
  resourceNotFound: 'Resource not found',
  badRequest: 'Bad request',
  internalServerError: 'Internal server error',
  invalidPhoneNumber: 'Invalid phone number format',
  unauthorized: 'Unauthorized access',
  forbidden: 'Forbidden',
  userNotFound: 'User not found',
  emailAlreadyExists: 'Email already exists',
  phoneAlreadyExists: 'Phone number already exists',
};

export const stockMessage = {
  marketIntraDayOperation: 'Get market IntraDay operation',
  marketIntraDaySuccess: 'Get market IntraDay successfully',
  marketIntraDayFailed: 'Get market IntraDay failed',

  marketDailyOperation: 'Get market Daily operation',
  marketDailySuccess: 'Get market Daily successfully',
  marketDailyFailed: 'Get market Daily failed',

  marketDailyAdjustOperation: 'Get market Daily Adjust operation',
  marketDailyAdjustSuccess: 'Get market Daily Adjust successfully',
  marketDailyAdjustFailed: 'Get market Daily Adjust failed',

  marketWeeklyOperation: 'Get market Weekly operation',
  marketWeeklySuccess: 'Get market Weekly successfully',
  marketWeeklyFailed: 'Get market Weekly failed',

  marketWeeklyAdjustedOperation: 'Get market Weekly Adjusted operation',
  marketWeeklyAdjustedSuccess: 'Get market Weekly Adjusted successfully',
  marketWeeklyAdjustedFailed: 'Get market Weekly Adjusted failed',

  marketMonthlyOperation: 'Get market Monthly operation',
  marketMonthlySuccess: 'Get market Monthly successfully',
  marketMonthlyFailed: 'Get market Monthly failed',

  marketMonthlyAdjustedOperation: 'Get market Monthly Adjusted operation',
  marketMonthlyAdjustedSuccess: 'Get market Monthly Adjusted successfully',
  marketMonthlyAdjustedFailed: 'Get market Monthly Adjusted failed',
};
