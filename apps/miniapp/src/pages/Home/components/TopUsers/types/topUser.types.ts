
/* =========================================
   Top Users Types
   ORIGINAL NET
========================================= */

export type TopUserMedal = "gold" | "silver" | "bronze" | "none";

export interface TopUser {
  id: string;

  // رتبه کاربر در جدول
  rank: number;

  // اطلاعات نمایشی
  displayName: string;
  username: string;
  avatarUrl?: string;

  // امتیاز و سطح کاربر
  score: number;
  level: string;

  // نشان و تأیید حساب
  medal: TopUserMedal;
  verified?: boolean;
}

export interface TopUsersResponse {
  items: TopUser[];
  total?: number;
  updatedAt?: string;
}
