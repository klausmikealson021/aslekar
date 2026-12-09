import { Bot, webhookCallback, Keyboard, InlineKeyboard } from "grammy";
import type { InputRichBlock, InputRichMessage } from "grammy/types";

interface Env {
  ADMIN_BOT_TOKEN: string;
  ADMIN_WEBHOOK_SECRET: string;
  ADMIN_API_SECRET: string;
  ADMIN_API: {
    fetch(request: Request): Promise<Response>;
  };
}

interface AdminOrder {
  id: string;
  orderNumber: string;
  telegramUserId: string;
  username: string | null;
  status: string;
  totalAmount: number | string;
  paidAmount: number | string;
  currencyCode: string;
  createdAt: string | number;
}

interface OrdersResponse {
  success: boolean;
  orders: AdminOrder[];
  hasMore?: boolean;
  nextOffset?: number | null;
}

interface AdminUser {
  telegramUserId: string;
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  createdAt: string | number;
  lastSeenAt: string | number;
  totalOrders: number;
  completedOrders: number;
  purchasedStars: number;
}

interface UsersResponse {
  success: boolean;
  users: AdminUser[];
  hasMore: boolean;
  nextOffset: number | null;
}

interface OrderDetailResponse {
  success: boolean;
  order: {
    orderNumber: string;
    telegramUserId: string;
    status: string;
    totalAmount: number | string;
    paidAmount: number | string;
    currencyCode: string;
    discountAmount: number | string;
    refundedAmount: number | string;
    customerNote: string | null;
    adminNote: string | null;
    createdAt: string | number;
    updatedAt: string | number;
    completedAt: string | number | null;
    cancelledAt: string | number | null;
  };
  items: {
    productTitle: string;
    productType: string;
    quantity: number;
    totalPrice: number | string;
    currencyCode: string;
  }[];
  payments: {
    paymentMethod: string;
    status: string;
  }[];
  statusHistory: Record<string, unknown>[];
}

interface UserSearchResponse {
  success: boolean;
  telegramUserId?: string;
  message?: string;
}
interface UserDetailResponse {
  success: boolean;
  user: Pick<
    AdminUser,
    | "telegramUserId"
    | "firstName"
    | "lastName"
    | "username"
    | "createdAt"
    | "lastSeenAt"
  >;
  stats: {
    totalOrders: number;
    completedOrders: number;
    pendingPaymentOrders: number;
    cancelledOrders: number;
  };
  completedAmounts: {
    currencyCode: string;
    totalAmount: number | string;
  }[];
  recentOrders: {
    id: string;
    orderNumber: string;
    status: string;
    totalAmount: number | string;
    currencyCode: string;
    createdAt: string | number;
  }[];
}

const sections = {
  "📦 سفارش‌ها": {
    title: "مدیریت سفارش‌ها",
    items: ["📋 مشاهده سفارش‌ها", "🔎 جستجوی سفارش"],
  },
  "👥 کاربران": {
    title: "مدیریت کاربران",
    items: ["📋 فهرست کاربران", "🔎 جستجوی کاربر"],
  },
  "🎁 محصولات": {
    title: "مدیریت محصولات",
    items: ["📋 فهرست محصولات", "⚙️ تنظیمات محصولات"],
  },
  "⚙️ سیستم": {
    title: "مدیریت سیستم",
    items: ["📊 وضعیت سیستم", "⚙️ تنظیمات سیستم"],
  },
  "🛡 مدیران": {
    title: "مدیریت مدیران",
    items: ["📋 فهرست مدیران", "➕ افزودن مدیر"],
  },
  "📈 گزارش‌ها": {
    title: "گزارش‌ها",
    items: [
      // گزارش سفارش‌ها: تعداد سفارش‌ها، وضعیت‌ها، روند ثبت و میانگین زمان تکمیل
      "📦 گزارش سفارش‌ها",

      // گزارش مالی: فروش، سود، هزینه مبنا، تخفیف‌ها و بازپرداخت‌ها
      "💰 گزارش مالی",

      // گزارش پرداخت‌ها: روش پرداخت، وضعیت تراکنش‌ها، رسیدها و خطاها
      "🧾 گزارش پرداخت‌ها",

      // گزارش بازپرداخت‌ها: درخواست‌ها، مبالغ، وضعیت و دلایل بازپرداخت
      "↩️ گزارش بازپرداخت‌ها",

      // گزارش کاربران: رشد کاربران، فعالیت، خرید و کاربران پرتکرار
      "👥 گزارش کاربران",

      // گزارش محصولات: تعداد فروش، درآمد و سود هر محصول و گروه محصول
      "🛍 گزارش محصولات",

      // گزارش Stars: گردش Stars، تغییرات موجودی و آمار خرید کاربران
      "⭐ گزارش Stars",

      // گزارش کیف پول: موجودی‌ها، شارژها، مصرف‌ها و گردش تراکنش‌ها
      "👛 گزارش کیف پول",

      // گزارش پردازش سفارش‌ها: تاریخچه وضعیت، زمان پردازش و عملکرد مدیران
      "🔄 گزارش پردازش سفارش‌ها",

      // گزارش قیمت‌گذاری: نرخ ارز، منابع نرخ و خطاهای محاسبه قیمت
      "📈 گزارش قیمت‌گذاری",

      // گزارش گیفت‌ها: آمار فروش، همگام‌سازی و خطاهای دریافت گیفت
      "🎁 گزارش گیفت‌ها",

      // گزارش اعلان‌ها: تعداد ارسال، موفقیت، خطا و تلاش‌های مجدد
      "🔔 گزارش اعلان‌ها",
    ],
  },
};

const mainKeyboard = new Keyboard()
  .text("📦 سفارش‌ها")
  .text("👥 کاربران")
  .row()
  .text("🎁 محصولات")
  .text("⚙️ سیستم")
  .row()
  .text("🛡 مدیران")
  .text("📈 گزارش‌ها")
  .resized();

const statusLabels: Record<string, string> = {
  pending_payment: "🟡 در انتظار پرداخت",
  paid: "🔵 پرداخت شده",
  preparing: "🟣 در حال آماده‌سازی",
  processing: "🔵 در حال پردازش",
  completed: "🟢 تکمیل شده",
  cancelled: "🔴 لغو شده",
  expired: "⚫ منقضی شده",
  failed: "🔴 ناموفق",
  partially_refunded: "🟠 بازپرداخت جزئی",
  refunded: "⚫ بازپرداخت شده",
};

const productTypeLabels: Record<string, string> = {
  premium: "تلگرام پرمیوم",
  telegram_stars: "تلگرام استارز",
  ordinary_gift: "هدیه تلگرام",
};

// توضیحات نمایشی گزارش‌ها؛ برای توسعه آینده هر گزارش، قابلیت‌های موردنیاز در کامنت‌های بخش sections مشخص شده‌اند.
const reportDescriptions: Record<string, string> = {
  "📦 گزارش سفارش‌ها": "وضعیت، تعداد، زمان تکمیل",
  "💰 گزارش مالی": "فروش، سود، هزینه و بازپرداخت",
  "🧾 گزارش پرداخت‌ها": "رسیدها، پرداخت‌ها و خطاها",
  "↩️ گزارش بازپرداخت‌ها": "درخواست‌ها و مبالغ برگشتی",
  "👥 گزارش کاربران": "رشد، فعالیت و خرید کاربران",
  "🛍 گزارش محصولات": "فروش و سود هر محصول",
  "⭐ گزارش Stars": "تراکنش‌ها و موجودی Stars",
  "👛 گزارش کیف پول": "موجودی و گردش حساب",
  "🔄 گزارش پردازش سفارش‌ها": "تاریخچه و عملکرد مدیران",
  "📈 گزارش قیمت‌گذاری": "نرخ ارز و موتور قیمت",
  "🎁 گزارش گیفت‌ها": "فروش و همگام‌سازی",
  "🔔 گزارش اعلان‌ها": "ارسال و خطاها",
};

function createSubmenu(section: keyof typeof sections) {
  const submenu = new InlineKeyboard();
  const sectionIndex = Object.keys(sections).indexOf(section);

  for (const [itemIndex, item] of sections[section].items.entries()) {
    submenu.text(item, `admin:action:${sectionIndex}:${itemIndex}`).row();
  }

  submenu.text("↩️ بازگشت به منوی اصلی", "admin:home");

  return submenu;
}

async function createSignature(
  secret: string,
  timestamp: string,
  telegramUserId: string,
): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${timestamp}.${telegramUserId}`),
  );

  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function callAdminApi(
  env: Env,
  telegramUserId: string,
  path: string,
  method: "GET" | "POST" = "GET",
): Promise<Response> {
  const timestamp = String(Math.floor(Date.now() / 1000));

  const signature = await createSignature(
    env.ADMIN_API_SECRET,
    timestamp,
    telegramUserId,
  );

  return env.ADMIN_API.fetch(
    new Request(`https://api.internal/internal/admin${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${env.ADMIN_API_SECRET}`,
        "X-Admin-Telegram-User-Id": telegramUserId,
        "X-Admin-Timestamp": timestamp,
        "X-Admin-Signature": signature,
      },
    }),
  );
}

function formatAmount(value: unknown, currencyCode: unknown): string {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "—";
  }

  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 3,
  }).format(amount);

  return currencyCode === "GRAM" ? `${formatted} GRAM` : `${formatted} تومان`;
}

function formatDate(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  const date = new Date(value as string | number);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(date);
}

function safeText(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  return String(value);
}

function getStatusLabel(status: unknown): string {
  const value = safeText(status);
  return statusLabels[value] ?? value;
}

function getProductTypeLabel(type: unknown): string {
  const value = safeText(type);
  return productTypeLabels[value] ?? value;
}

async function resolveAdminNames(
  bot: Bot,
  statusHistory: Record<string, unknown>[],
): Promise<Map<string, string>> {
  const adminIds = [
    ...new Set(
      statusHistory
        .map((history) => safeText(history.changedBy))
        .filter((id) => id !== "—" && /^\d+$/.test(id)),
    ),
  ];

  const adminNames = new Map<string, string>();

  await Promise.all(
    adminIds.map(async (adminId) => {
      try {
        const chat = await bot.api.getChat(Number(adminId));

        if ("username" in chat && chat.username) {
          adminNames.set(adminId, `@${chat.username}`);
        } else if ("first_name" in chat && chat.first_name) {
          adminNames.set(adminId, chat.first_name);
        } else {
          adminNames.set(adminId, "مدیر");
        }
      } catch {
        adminNames.set(adminId, "مدیر");
      }
    }),
  );

  return adminNames;
}

function buildOrdersMessage(
  orders: AdminOrder[],
  options?: {
    title?: string;
    description?: string;
    emptyText?: string;
    pagination?: {
      text: string;
      callbackData: string;
    };
  },
): InputRichMessage {
  const recentOrders = orders.slice(0, 50);

  const blocks: InputRichBlock[] = [
    {
      type: "heading",
      text: options?.title ?? "📦 مدیریت سفارش‌ها",
      size: 1,
    },
    {
      type: "paragraph",
      text: [
        {
          type: "bold",
          text:
            options?.description ??
            `آخرین ${recentOrders.length} سفارش ثبت‌شده در شبکه اصلی`,
        },
      ],
    },
    {
      type: "divider",
    },
  ];

  if (recentOrders.length === 0) {
    blocks.push({
      type: "paragraph",
      text: options?.emptyText ?? "📭 هنوز هیچ سفارشی ثبت نشده است.",
    });
  } else {
    for (const [index, order] of recentOrders.entries()) {
      blocks.push({
        type: "table",
        is_bordered: true,
        is_striped: true,
        cells: [
          [
            {
              text: "شماره سفارش",
              is_header: true as const,
              align: "center",
              valign: "middle",
            },
            {
              text: "یوزرنیم سفارش‌دهنده",
              is_header: true as const,
              align: "center",
              valign: "middle",
            },
            {
              text: "وضعیت سفارش",
              is_header: true as const,
              align: "center",
              valign: "middle",
            },
            {
              text: "مبلغ سفارش",
              is_header: true as const,
              align: "center",
              valign: "middle",
            },
            {
              text: "تاریخ و ساعت",
              is_header: true as const,
              align: "center",
              valign: "middle",
            },
          ],
          [
            {
              text: [
                {
                  type: "code",
                  text: safeText(order.orderNumber),
                },
                {
                  type: "button",
                  button: {
                    text: "📋",
                    copy_text: {
                      text: order.orderNumber,
                    },
                  },
                },
              ],
              align: "center",
              valign: "middle",
            },
            {
              text: order.username ? `@${order.username}` : "بدون یوزرنیم",
              align: "center",
              valign: "middle",
            },
            {
              text: getStatusLabel(order.status),
              align: "center",
              valign: "middle",
            },
            {
              text: formatAmount(order.totalAmount, order.currencyCode),
              align: "center",
              valign: "middle",
            },
            {
              text: formatDate(order.createdAt),
              align: "center",
              valign: "middle",
            },
          ],
        ],
      });

      blocks.push({
        type: "buttons",
        align: "center",
        buttons: [
          {
            text: "🔍 مشاهده جزئیات سفارش",
            style: "primary",
            callback_data: `admin:order:${order.id}`,
          },
        ],
      });

      if (index < recentOrders.length - 1) {
        blocks.push({
          type: "divider",
        });
      }
    }
  }

  if (options?.pagination) {
    blocks.push({
      type: "buttons",
      align: "center",
      buttons: [
        {
          text: options.pagination.text,
          style: "primary",
          callback_data: options.pagination.callbackData,
        },
      ],
    });
  }

  blocks.push(
    {
      type: "divider",
    },
    {
      type: "pullquote",
      text: "ORIGINAL NET | پنل مدیریت سفارش‌ها",
    },
  );

  return {
    blocks,
    is_rtl: true,
  };
}

function buildUsersMessage(
  users: AdminUser[],
  filter: string,
  offset: number,
  hasMore: boolean,
  nextOffset: number | null,
): InputRichMessage {
  const filterTitles: Record<string, string> = {
    all: "همه کاربران",
    with_orders: "کاربران دارای سفارش",
    without_orders: "کاربران بدون سفارش",
  };

  const blocks: InputRichBlock[] = [
    {
      type: "heading",
      text: "👥 فهرست کاربران",
      size: 1,
    },
    {
      type: "paragraph",
      text:
        `${filterTitles[filter] ?? "همه کاربران"}\n` +
        `تعداد نمایش: ${users.length} نفر | صفحه ${Math.floor(offset / 6) + 1}`,
    },
    { type: "divider" },
  ];

  if (users.length === 0) {
    blocks.push({
      type: "paragraph",
      text: "📭 کاربری برای نمایش پیدا نشد.",
    });
  }

  for (const user of users) {
    const fullName =
      [user.firstName, user.lastName].filter(Boolean).join(" ") ||
      "کاربر بدون نام";

    blocks.push(
      {
        type: "heading",
        text: fullName,
        size: 1,
      },
      {
        type: "table",
        is_bordered: true,
        is_striped: true,
        cells: [
          [
            {
              text: "Username",
              is_header: true,
              align: "center",
              valign: "middle",
            },
            {
              text: "تاریخ عضویت",
              is_header: true,
              align: "center",
              valign: "middle",
            },
            {
              text: "سفارش‌های تکمیل‌شده",
              is_header: true,
              align: "center",
              valign: "middle",
            },
            {
              text: "Stars خریداری‌شده",
              is_header: true,
              align: "center",
              valign: "middle",
            },
          ],
          [
            {
              text: user.username ? `@${user.username}` : "بدون یوزرنیم",
              align: "center",
              valign: "middle",
            },
            {
              text: formatDate(user.createdAt),
              align: "center",
              valign: "middle",
            },
            {
              text: String(user.completedOrders),
              align: "center",
              valign: "middle",
            },
            {
              text: new Intl.NumberFormat("en-US").format(user.purchasedStars),
              align: "center",
              valign: "middle",
            },
          ],
        ],
      },
      {
        type: "buttons",
        align: "center",
        buttons: [
          {
            text: "👤 جزئیات کاربر",
            style: "primary",
            callback_data: `admin:user:${user.telegramUserId}`,
          },
          {
            text: "📞 تماس با کاربر",
            style: "success" as const,
            url: user.username
              ? `https://t.me/${user.username.replace(/^@/, "")}`
              : `tg://user?id=${user.telegramUserId}`,
          },
        ],
      },
      { type: "divider" },
    );
  }

  blocks.push({
    type: "buttons",
    align: "center",
    buttons: [
      {
        text: "👥 همه کاربران",
        style: "primary",
        callback_data: "admin:users:filter:all:0",
      },
      {
        text: "🟢 کاربران دارای سفارش",
        style: "success",
        callback_data: "admin:users:filter:with_orders:0",
      },
      {
        text: "🔴 کاربران بدون سفارش",
        style: "danger",
        callback_data: "admin:users:filter:without_orders:0",
      },
    ],
  });

  if (hasMore && nextOffset !== null) {
    blocks.push({
      type: "buttons",
      align: "center",
      buttons: [
        {
          text: "📚 نمایش کاربران بیشتر",
          style: "primary",
          callback_data: `admin:users:filter:${filter}:${nextOffset}`,
        },
      ],
    });
  }

  blocks.push({
    type: "footer",
    text: "ORIGINAL NET | مدیریت کاربران",
  });

  return {
    blocks,
    is_rtl: true,
  };
}

async function getUserProfilePhotoFileId(
  bot: Bot,
  telegramUserId: string,
): Promise<string | undefined> {
  try {
    const profile = await bot.api.getUserProfilePhotos(Number(telegramUserId), {
      offset: 0,
      limit: 1,
    });

    const latestPhoto = profile.photos[0];

    console.log("USER PROFILE PHOTO CHECK:", {
      telegramUserId,
      totalCount: profile.total_count,
      photoSizes:
        latestPhoto?.map((photo) => ({
          width: photo.width,
          height: photo.height,
        })) ?? [],
    });

    if (!latestPhoto || latestPhoto.length === 0) {
      return undefined;
    }

    const largestPhoto = latestPhoto.reduce((largest, current) =>
      current.width * current.height > largest.width * largest.height
        ? current
        : largest,
    );

    return largestPhoto.file_id;
  } catch (error) {
    console.error("Fetching user profile photo failed:", error);
    return undefined;
  }
}

function buildUserDetailMessage(
  data: UserDetailResponse,
  profilePhotoFileId?: string,
): InputRichMessage {
  const user = data.user;

  const blocks: InputRichBlock[] = [
    {
      type: "heading",
      text: "👤 جزئیات کاربر",
      size: 1,
    },
    {
      type: "pullquote",
      text: [
        {
          type: "bold",
          text:
            [user.firstName, user.lastName].filter(Boolean).join(" ") ||
            "کاربر بدون نام",
        },
      ],
    },
    ...(profilePhotoFileId
      ? [
          {
            type: "photo" as const,
            photo: {
              type: "photo" as const,
              media: profilePhotoFileId,
            },
          },
        ]
      : []),
    {
      type: "table",
      is_bordered: true,
      is_striped: true,
      cells: [
        [
          {
            text: "اطلاعات حساب",
            is_header: true,
            align: "center",
            valign: "middle",
          },
        ],
        [
          {
            text: `نام: ${safeText(user.firstName)}`,
            align: "center",
            valign: "middle",
          },
        ],
        [
          {
            text: `نام خانوادگی: ${safeText(user.lastName)}`,
            align: "center",
            valign: "middle",
          },
        ],
        [
          {
            text: `Username: ${user.username ? `@${user.username}` : "ندارد"}`,
            align: "center",
            valign: "middle",
          },
        ],
        [
          {
            text: `شناسه تلگرام: ${user.telegramUserId}`,
            align: "center",
            valign: "middle",
          },
        ],
        [
          {
            text: `تاریخ عضویت: ${formatDate(user.createdAt)}`,
            align: "center",
            valign: "middle",
          },
        ],
        [
          {
            text: `آخرین فعالیت: ${formatDate(user.lastSeenAt)}`,
            align: "center",
            valign: "middle",
          },
        ],
      ],
    },
    { type: "divider" },
    {
      type: "heading",
      text: "📊 آمار سفارش‌ها",
      size: 2,
    },
    {
      type: "table",
      is_bordered: true,
      is_striped: true,
      cells: [
        [
          { text: "شاخص", is_header: true, align: "center", valign: "middle" },
          { text: "تعداد", is_header: true, align: "center", valign: "middle" },
        ],
        [
          { text: "کل سفارش‌ها", align: "center", valign: "middle" },
          {
            text: String(data.stats.totalOrders),
            align: "center",
            valign: "middle",
          },
        ],
        [
          { text: "تکمیل‌شده", align: "center", valign: "middle" },
          {
            text: String(data.stats.completedOrders),
            align: "center",
            valign: "middle",
          },
        ],
        [
          { text: "در انتظار پرداخت", align: "center", valign: "middle" },
          {
            text: String(data.stats.pendingPaymentOrders),
            align: "center",
            valign: "middle",
          },
        ],
        [
          { text: "لغوشده", align: "center", valign: "middle" },
          {
            text: String(data.stats.cancelledOrders),
            align: "center",
            valign: "middle",
          },
        ],
      ],
    },
    {
      type: "paragraph",
      text:
        "مجموع سفارش‌های تکمیل‌شده:\n" +
        (data.completedAmounts.length
          ? data.completedAmounts
              .map((item) => formatAmount(item.totalAmount, item.currencyCode))
              .join("\n")
          : "بدون سفارش تکمیل‌شده"),
    },
    { type: "divider" },
    {
      type: "heading",
      text: "📦 سه سفارش آخر",
      size: 2,
    },
  ];

  if (data.recentOrders.length === 0) {
    blocks.push({
      type: "paragraph",
      text: "این کاربر هنوز سفارشی ثبت نکرده است.",
    });
  } else {
    for (const order of data.recentOrders) {
      blocks.push(
        {
          type: "table",
          is_bordered: true,
          is_striped: true,
          cells: [
            [
              {
                text: "مشخصات سفارش",
                is_header: true,
                align: "center",
                valign: "middle",
              },
            ],
            [
              {
                text: `شماره: ${order.orderNumber}`,
                align: "center",
                valign: "middle",
              },
            ],
            [
              {
                text: `تاریخ: ${formatDate(order.createdAt)}`,
                align: "center",
                valign: "middle",
              },
            ],
            [
              {
                text: `مبلغ: ${formatAmount(order.totalAmount, order.currencyCode)}`,
                align: "center",
                valign: "middle",
              },
            ],
            [
              {
                text: `وضعیت: ${getStatusLabel(order.status)}`,
                align: "center",
                valign: "middle",
              },
            ],
          ],
        },
        {
          type: "buttons",
          align: "center",
          buttons: [
            {
              text: "🔍 مشاهده جزئیات سفارش",
              style: "primary",
              callback_data: `admin:order:${order.id}`,
            },
          ],
        },
      );
    }
  }

  if (data.stats.totalOrders > 0) {
    blocks.push({
      type: "buttons",
      align: "center",
      buttons: [
        {
          text: "📚 مشاهده همه سفارش‌ها",
          style: "primary",
          callback_data: `admin:user:orders:${user.telegramUserId}:0`,
        },
      ],
    });
  }

  blocks.push(
    {
      type: "buttons",
      align: "center",
      buttons: [
        {
          text: "📞 تماس مستقیم با کاربر",
          style: "success",
          url: user.username
            ? `https://t.me/${user.username.replace(/^@/, "")}`
            : `tg://user?id=${user.telegramUserId}`,
        },
      ],
    },
    {
      type: "buttons",
      align: "center",
      buttons: [
        {
          text: "🔎 جستجوی کاربر دیگر",
          style: "primary",
          callback_data: "admin:action:1:1",
        },
      ],
    },
    {
      type: "buttons",
      align: "center",
      buttons: [
        {
          text: "↩️ بازگشت به کاربران",
          style: "primary",
          callback_data: "admin:action:1:0",
        },
      ],
    },
  );

  blocks.push({
    type: "footer",
    text: "ORIGINAL NET | جزئیات کاربر",
  });

  return {
    blocks,
    is_rtl: true,
  };
}

function buildOrderDetailMessage(
  data: OrderDetailResponse,
  adminNames: Map<string, string>,
): InputRichMessage {
  const order = data.order;
  const currency = order.currencyCode;

  const blocks: InputRichBlock[] = [
    {
      type: "heading",
      text: "🧾 جزئیات سفارش",
      size: 1,
    },
    {
      type: "paragraph",
      text:
        `${getStatusLabel(order.status)}\n` +
        `شماره سفارش: ${safeText(order.orderNumber)}`,
    },
    {
      type: "divider",
    },
    {
      type: "heading",
      text: "👤 اطلاعات مشتری",
      size: 2,
    },
    {
      type: "paragraph",
      text: `شناسه تلگرام: ${safeText(order.telegramUserId)}`,
    },
    {
      type: "divider",
    },
    {
      type: "heading",
      text: `🛍 اقلام سفارش (${data.items.length})`,
      size: 2,
    },
  ];

  if (data.items.length === 0) {
    blocks.push({
      type: "paragraph",
      text: "هیچ محصولی ثبت نشده است.",
    });
  } else {
    blocks.push({
      type: "table",
      is_bordered: true,
      is_striped: true,
      cells: [
        [
          { text: "محصول", is_header: true, align: "center", valign: "middle" },
          { text: "تعداد", is_header: true, align: "center", valign: "middle" },
          { text: "مبلغ", is_header: true, align: "center", valign: "middle" },
        ],
        ...data.items.map((item) => [
          {
            text:
              `${safeText(item.productTitle)}\n` +
              `(${getProductTypeLabel(item.productType)})`,
            align: "center" as const,
            valign: "middle" as const,
          },
          {
            text: safeText(item.quantity),
            align: "center" as const,
            valign: "middle" as const,
          },
          {
            text: formatAmount(item.totalPrice, item.currencyCode),
            align: "center" as const,
            valign: "middle" as const,
          },
        ]),
      ],
    });
  }

  blocks.push(
    {
      type: "divider",
    },
    {
      type: "heading",
      text: "💰 اطلاعات مالی",
      size: 2,
    },
  );

  const financialRows: NonNullable<
    Extract<InputRichBlock, { type: "table" }>["cells"]
  > = [
    [
      {
        text: "شرح",
        is_header: true as const,
        align: "center",
        valign: "middle",
      },
      {
        text: "مبلغ",
        is_header: true as const,
        align: "center",
        valign: "middle",
      },
    ],
    [
      { text: "مبلغ سفارش", align: "center", valign: "middle" },
      {
        text: formatAmount(order.totalAmount, currency),
        align: "center",
        valign: "middle",
      },
    ],
    [
      { text: "پرداخت‌شده", align: "center", valign: "middle" },
      {
        text: formatAmount(order.paidAmount, currency),
        align: "center",
        valign: "middle",
      },
    ],
  ];

  if (Number(order.discountAmount) > 0) {
    financialRows.push([
      { text: "تخفیف", align: "center", valign: "middle" },
      {
        text: formatAmount(order.discountAmount, currency),
        align: "center",
        valign: "middle",
      },
    ]);
  }

  if (Number(order.refundedAmount) > 0) {
    financialRows.push([
      { text: "بازپرداخت", align: "center", valign: "middle" },
      {
        text: formatAmount(order.refundedAmount, currency),
        align: "center",
        valign: "middle",
      },
    ]);
  }

  if (data.payments.length > 0) {
    const payment = data.payments[0];

    financialRows.push(
      [
        { text: "روش پرداخت", align: "center", valign: "middle" },
        {
          text: safeText(payment.paymentMethod),
          align: "center",
          valign: "middle",
        },
      ],
      [
        { text: "وضعیت پرداخت", align: "center", valign: "middle" },
        { text: safeText(payment.status), align: "center", valign: "middle" },
      ],
    );
  }

  blocks.push({
    type: "table",
    is_bordered: true,
    is_striped: true,
    cells: financialRows,
  });

  blocks.push(
    {
      type: "divider",
    },
    {
      type: "heading",
      text: "📜 روند تغییر وضعیت",
      size: 2,
    },
  );

  if (data.statusHistory.length === 0) {
    blocks.push({
      type: "paragraph",
      text: "تغییری برای این سفارش ثبت نشده است.",
    });
  } else {
    const historyText = data.statusHistory
      .map((history) => {
        const adminId = safeText(history.changedBy);
        const adminName = adminNames.get(adminId) ?? "مدیر";

        return (
          `از ${getStatusLabel(history.previousStatus)}\n` +
          `به ${getStatusLabel(history.newStatus)}\n` +
          `مدیر: ${adminName}\n` +
          `زمان: ${formatDate(history.createdAt)}`
        );
      })
      .join("\n\n");

    if (data.statusHistory.length >= 3) {
      blocks.push({
        type: "expandable_blockquote",
        blocks: [
          {
            type: "paragraph",
            text: historyText,
          },
        ],
      });
    } else {
      blocks.push({
        type: "paragraph",
        text: historyText,
      });
    }
  }

  if (order.customerNote || order.adminNote) {
    const notesText = [
      order.customerNote
        ? `یادداشت مشتری:\n${safeText(order.customerNote)}`
        : "",
      order.adminNote ? `یادداشت مدیر:\n${safeText(order.adminNote)}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const noteLines = notesText.split(/\r?\n/).length;

    blocks.push(
      {
        type: "divider",
      },
      {
        type: "heading",
        text: "📝 یادداشت‌ها",
        size: 2,
      },
    );

    if (noteLines > 3) {
      blocks.push({
        type: "expandable_blockquote",
        blocks: [
          {
            type: "paragraph",
            text: notesText,
          },
        ],
      });
    } else {
      blocks.push({
        type: "blockquote",
        blocks: [
          {
            type: "paragraph",
            text: notesText,
          },
        ],
      });
    }
  }

  blocks.push(
    {
      type: "divider",
    },
    {
      type: "heading",
      text: "🕒 زمان‌بندی",
      size: 2,
    },
  );

  let timeline =
    `ثبت سفارش: ${formatDate(order.createdAt)}\n` +
    `آخرین بروزرسانی: ${formatDate(order.updatedAt)}`;

  if (order.completedAt) {
    timeline += `\nتکمیل سفارش: ${formatDate(order.completedAt)}`;
  }

  if (order.cancelledAt) {
    timeline += `\nلغو سفارش: ${formatDate(order.cancelledAt)}`;
  }

  blocks.push(
    {
      type: "paragraph",
      text: timeline,
    },
    {
      type: "divider",
    },
    {
      type: "footer",
      text: "ORIGINAL NET | جزئیات سفارش",
    },
  );

  return {
    blocks,
    is_rtl: true,
  };
}

function createBot(env: Env) {
  const bot = new Bot(env.ADMIN_BOT_TOKEN);

  bot.command("cancel", async (ctx) => {
    await ctx.reply("🚫 عملیات جاری لغو شد.", {
      reply_markup: mainKeyboard,
    });
  });
  bot.command("help", async (ctx) => {
    await ctx.reply(
      "📖 راهنمای پنل مدیریت ORIGINAL NET\n\n" +
        "/start - ورود به پنل مدیریت\n" +
        "/help - نمایش راهنمای دستورات\n" +
        "/cancel - لغو عملیات جاری\n\n" +
        "برای جستجوی سفارش، از بخش سفارش‌ها استفاده کنید.",
    );

    await ctx.reply("منوی اصلی پنل مدیریت:", {
      reply_markup: mainKeyboard,
    });
  });
  bot.command("start", async (ctx) => {
    await ctx.api.setMyCommands([
      {
        command: "start",
        description: "ورود به پنل مدیریت",
      },
      {
        command: "help",
        description: "راهنمای دستورات ربات",
      },
      {
        command: "cancel",
        description: "لغو عملیات جاری",
      },
    ]);

    if (!ctx.from) {
      await ctx.reply("امکان شناسایی حساب تلگرام وجود ندارد.");
      return;
    }

    const telegramUserId = String(ctx.from.id);

    try {
      const response = await callAdminApi(
        env,
        telegramUserId,
        "/auth/check",
        "POST",
      );

      const result = (await response.json()) as {
        success: boolean;
        accountType?: string;
      };

      if (!response.ok || !result.success) {
        await ctx.reply("⛔ دسترسی شما به پنل مدیریت مجاز نیست.");
        return;
      }

      await ctx.reply(
        "🔐 پنل مدیریت ORIGINAL NET\n\n" +
          "✅ احراز هویت با موفقیت انجام شد.\n" +
          `👤 سطح حساب: ${safeText(result.accountType)}\n\n` +
          "برای ورود به هر بخش، از منوی پایین استفاده کنید.",
        {
          reply_markup: mainKeyboard,
        },
      );
    } catch (error) {
      console.error("Admin authentication failed:", error);

      await ctx.reply(
        "⚠️ ارتباط با سامانه مدیریت برقرار نشد. لطفاً بعداً تلاش کنید.",
      );
    }
  });

  bot.hears(Object.keys(sections), async (ctx) => {
    if (!ctx.message || !("text" in ctx.message)) {
      return;
    }

    const section = ctx.message.text as keyof typeof sections;
    const selected = sections[section];

    const description =
      section === "📈 گزارش‌ها"
        ? selected.items
            .map((item) => `${item}\n${reportDescriptions[item]}`)
            .join("\n\n")
        : "یکی از گزینه‌های زیر را انتخاب کنید:";

    await ctx.reply(`🔹 ${selected.title}\n\n${description}`, {
      reply_markup: createSubmenu(section),
    });
  });

  bot.callbackQuery("admin:action:0:0", async (ctx) => {
    await ctx.answerCallbackQuery();

    if (!ctx.from) {
      return;
    }

    try {
      const response = await callAdminApi(
        env,
        String(ctx.from.id),
        "/orders?limit=10",
      );

      if (!response.ok) {
        await ctx.reply("⚠️ دریافت سفارش‌ها با خطا مواجه شد.");
        return;
      }

      const result = (await response.json()) as OrdersResponse;

      if (!result.success || !Array.isArray(result.orders)) {
        await ctx.reply("⚠️ پاسخ دریافتی از سامانه معتبر نیست.");
        return;
      }

      await ctx.replyWithRichMessage(buildOrdersMessage(result.orders));
    } catch (error) {
      console.error("Fetching recent orders failed:", error);

      await ctx.reply(
        "⚠️ دریافت سفارش‌ها امکان‌پذیر نیست. لطفاً دوباره تلاش کنید.",
      );
    }
  });

  bot.callbackQuery("admin:action:1:1", async (ctx) => {
    await ctx.answerCallbackQuery();

    await ctx.reply(
      "🔎 جستجوی مستقل کاربر\n\n" +
        "Username یا شناسه عددی تلگرام کاربر را ارسال کنید.\n\n" +
        "مثال: @username یا 123456789\n\n" +
        "برای لغو، دستور /cancel را ارسال کنید.",
      {
        reply_markup: {
          force_reply: true,
          selective: true,
          input_field_placeholder: "Username یا Telegram ID",
        },
      },
    );
  });

  bot.callbackQuery("admin:action:1:0", async (ctx) => {
    await ctx.answerCallbackQuery();

    if (!ctx.from) return;

    try {
      const response = await callAdminApi(
        env,
        String(ctx.from.id),
        "/users?filter=all&offset=0",
      );

      if (!response.ok) {
        const errorBody = await response.clone().text();

        console.error("Fetching users API failed:", {
          status: response.status,
          statusText: response.statusText,
          body: errorBody,
        });

        await ctx.reply(`⚠️ خطای دریافت کاربران\nکد خطا: ${response.status}`);
        return;
      }

      const result = (await response.json()) as UsersResponse;

      console.log(
        "ADMIN USERS API DATA:",
        JSON.stringify(
          result.users.map((user) => ({
            telegramUserId: user.telegramUserId,
            username: user.username,
            completedOrders: user.completedOrders,
            purchasedStars: user.purchasedStars,
          })),
        ),
      );

      if (!result.success || !Array.isArray(result.users)) {
        await ctx.reply("⚠️ اطلاعات دریافتی کاربران معتبر نیست.");
        return;
      }

      await ctx.replyWithRichMessage(
        buildUsersMessage(
          result.users,
          "all",
          0,
          result.hasMore,
          result.nextOffset,
        ),
      );
    } catch (error) {
      console.error("Fetching users failed:", error);
      await ctx.reply("⚠️ دریافت فهرست کاربران امکان‌پذیر نیست.");
    }
  });

  bot.callbackQuery("admin:action:0:1", async (ctx) => {
    await ctx.answerCallbackQuery();

    await ctx.reply("🔎 جستجوی سفارش\n\nروش جستجو را انتخاب کنید:", {
      reply_markup: new InlineKeyboard()
        .text("📦 شماره یا شناسه سفارش", "admin:search:type:order")
        .row()
        .text("👤 شناسه یا یوزرنیم کاربر", "admin:search:type:user"),
    });
  });

  bot.callbackQuery("admin:search:type:order", async (ctx) => {
    await ctx.answerCallbackQuery();

    await ctx.reply(
      "📦 شماره سفارش یا شناسه داخلی آن را ارسال کنید.\n\nبرای لغو جستجو دستور /cancel را بفرستید.",
      {
        reply_markup: {
          force_reply: true,
          selective: true,
          input_field_placeholder: "شماره یا شناسه سفارش",
        },
      },
    );
  });

  bot.callbackQuery("admin:search:type:user", async (ctx) => {
    await ctx.answerCallbackQuery();

    await ctx.reply(
      "👤 یوزرنیم یا شناسه عددی تلگرام کاربر را ارسال کنید.\n\nبرای لغو جستجو دستور /cancel را بفرستید.",
      {
        reply_markup: {
          force_reply: true,
          selective: true,
          input_field_placeholder: "Username یا Telegram ID",
        },
      },
    );
  });

  bot.on("message:text", async (ctx) => {
    const message = ctx.message;
    const replyMessage = message.reply_to_message;

    if (
      !replyMessage ||
      !("text" in replyMessage) ||
      typeof replyMessage.text !== "string"
    ) {
      return;
    }

    const prompt =
      typeof replyMessage.text === "string" ? replyMessage.text : "";

    if (!prompt) {
      return;
    }

    const query = message.text.trim();

    if (
      !prompt.startsWith("📦 شماره سفارش یا شناسه داخلی آن را ارسال کنید.") &&
      !prompt.startsWith(
        "👤 یوزرنیم یا شناسه عددی تلگرام کاربر را ارسال کنید.",
      ) &&
      !prompt.startsWith("🔎 جستجوی مستقل کاربر")
    ) {
      return;
    }

    if (query === "/cancel") {
      await ctx.reply("❌ جستجو لغو شد.");
      return;
    }

    if (query.startsWith("/")) {
      return;
    }
    if (!ctx.from) {
      return;
    }

    const isOrderSearch = prompt.startsWith(
      "📦 شماره سفارش یا شناسه داخلی آن را ارسال کنید.",
    );

    const isProfileSearch = prompt.startsWith("🔎 جستجوی مستقل کاربر");

    if (isOrderSearch) {
      if (query.length < 3 || query.length > 64) {
        await ctx.reply(
          "⚠️ ورودی نامعتبر است. شماره یا شناسه سفارش باید بین ۳ تا ۶۴ کاراکتر باشد.",
        );
        return;
      }
    } else {
      const normalizedQuery = query.replace(/^@/, "").toLowerCase();

      if (!/^(?:\d{1,20}|[a-zA-Z0-9_]{5,32})$/.test(normalizedQuery)) {
        await ctx.reply(
          "⚠️ ورودی معتبر نیست. یوزرنیم یا شناسه عددی تلگرام را بررسی کن.",
        );
        return;
      }
    }

    try {
      if (isProfileSearch) {
        const normalizedQuery = query.replace(/^@/, "").toLowerCase();

        const searchResponse = await callAdminApi(
          env,
          String(ctx.from.id),
          `/users/search?q=${encodeURIComponent(normalizedQuery)}`,
        );

        if (!searchResponse.ok) {
          if (searchResponse.status === 404) {
            await ctx.reply("🔎 کاربری با این مشخصات پیدا نشد.");
          } else if (searchResponse.status === 409) {
            await ctx.reply("⚠️ چند کاربر با این مشخصات پیدا شدند.");
          } else if (searchResponse.status === 400) {
            await ctx.reply("⚠️ شناسه یا Username معتبر نیست.");
          } else {
            await ctx.reply("⚠️ جستجوی کاربر با خطا مواجه شد.");
          }
          return;
        }

        const searchResult =
          (await searchResponse.json()) as UserSearchResponse;

        if (
          !searchResult.success ||
          !searchResult.telegramUserId ||
          !/^\d{1,20}$/.test(searchResult.telegramUserId)
        ) {
          await ctx.reply("⚠️ پاسخ جستجوی کاربر معتبر نیست.");
          return;
        }

        const detailResponse = await callAdminApi(
          env,
          String(ctx.from.id),
          `/users/${searchResult.telegramUserId}`,
        );

        if (!detailResponse.ok) {
          await ctx.reply("⚠️ دریافت پروفایل کاربر با خطا مواجه شد.");
          return;
        }

        const detailResult =
          (await detailResponse.json()) as UserDetailResponse;

        if (
          !detailResult.success ||
          !detailResult.user ||
          !detailResult.stats ||
          !Array.isArray(detailResult.completedAmounts) ||
          !Array.isArray(detailResult.recentOrders)
        ) {
          await ctx.reply("⚠️ اطلاعات پروفایل کاربر معتبر نیست.");
          return;
        }

        const profilePhotoFileId = await getUserProfilePhotoFileId(
          bot,
          detailResult.user.telegramUserId,
        );

        await ctx.replyWithRichMessage(
          buildUserDetailMessage(detailResult, profilePhotoFileId),
        );
        return;
      }

      const path = isOrderSearch
        ? `/orders/search?q=${encodeURIComponent(query)}`
        : `/orders/search/user?q=${encodeURIComponent(
            query.replace(/^@/, "").toLowerCase(),
          )}&limit=6&offset=0`;

      const response = await callAdminApi(env, String(ctx.from.id), path);

      if (!response.ok) {
        await ctx.reply("⚠️ جستجو با خطا مواجه شد. لطفاً دوباره تلاش کن.");
        return;
      }

      const result = (await response.json()) as OrdersResponse;

      if (!result.success || !Array.isArray(result.orders)) {
        await ctx.reply("⚠️ پاسخ دریافتی از سامانه معتبر نیست.");
        return;
      }

      if (isOrderSearch) {
        await ctx.replyWithRichMessage(
          buildOrdersMessage(result.orders, {
            title: "🔎 نتایج جستجوی سفارش",
            description: `تعداد سفارش‌های پیدا شده: ${result.orders.length}`,
            emptyText: "📭 هیچ سفارشی با این شماره یا شناسه پیدا نشد.",
          }),
        );
        return;
      }

      const normalizedQuery = query.replace(/^@/, "").toLowerCase();

      const pagination =
        result.hasMore &&
        result.nextOffset !== null &&
        result.nextOffset !== undefined
          ? {
              text: "📚 نمایش بیشتر سفارش‌ها",
              callbackData: `admin:search:more:${normalizedQuery}:${result.nextOffset}`,
            }
          : undefined;

      await ctx.replyWithRichMessage(
        buildOrdersMessage(result.orders, {
          title: "👤 سفارش‌های کاربر",
          description: `۶ سفارش آخر کاربر: ${normalizedQuery}`,
          emptyText: "📭 این کاربر در ۳۰ روز گذشته سفارشی ثبت نکرده است.",
          pagination,
        }),
      );
    } catch (error) {
      console.error("Order search failed:", error);

      await ctx.reply("⚠️ اجرای جستجو امکان‌پذیر نیست. لطفاً دوباره تلاش کن.");
    }
  });

  bot.callbackQuery(
    /^admin:search:more:([a-zA-Z0-9_]{1,32}):(\d{1,6})$/,
    async (ctx) => {
      await ctx.answerCallbackQuery();

      if (!ctx.from) {
        return;
      }

      const query = ctx.match[1].replace(/^@/, "").toLowerCase();
      const offset = Number(ctx.match[2]);

      if (
        !/^(?:\d{1,20}|[a-zA-Z0-9_]{5,32})$/.test(query) ||
        !Number.isSafeInteger(offset) ||
        offset < 6 ||
        offset > 100000
      ) {
        await ctx.reply("⚠️ درخواست صفحه‌بندی معتبر نیست.");
        return;
      }

      try {
        const path =
          `/orders/search/user?q=${encodeURIComponent(query)}` +
          `&limit=50&offset=${offset}`;

        const response = await callAdminApi(env, String(ctx.from.id), path);

        if (!response.ok) {
          await ctx.reply("⚠️ دریافت سفارش‌های بعدی با خطا مواجه شد.");
          return;
        }

        const result = (await response.json()) as OrdersResponse;

        if (
          !result.success ||
          !Array.isArray(result.orders) ||
          (result.nextOffset !== null &&
            result.nextOffset !== undefined &&
            (!Number.isSafeInteger(result.nextOffset) ||
              result.nextOffset <= offset ||
              result.nextOffset > 100000))
        ) {
          await ctx.reply("⚠️ اطلاعات صفحه‌بندی معتبر نیست.");
          return;
        }

        if (result.orders.length === 0) {
          await ctx.reply("📭 سفارش دیگری برای نمایش وجود ندارد.");
          return;
        }

        const pagination =
          result.hasMore &&
          result.nextOffset !== null &&
          result.nextOffset !== undefined
            ? {
                text: "📚 نمایش ادامه سفارش‌ها",
                callbackData: `admin:search:more:${query}:${result.nextOffset}`,
              }
            : undefined;

        await ctx.replyWithRichMessage(
          buildOrdersMessage(result.orders, {
            title: "👤 ادامه سفارش‌های کاربر",
            description:
              `سفارش‌های کاربر ${query} | ` +
              `ردیف ${offset + 1} تا ${offset + result.orders.length}`,
            emptyText: "📭 سفارش دیگری برای نمایش وجود ندارد.",
            pagination,
          }),
        );
      } catch (error) {
        console.error("User order pagination failed:", error);

        await ctx.reply("⚠️ دریافت ادامه سفارش‌ها امکان‌پذیر نیست.");
      }
    },
  );

  bot.callbackQuery(
    /^admin:users:filter:(all|with_orders|without_orders):(\d{1,6})$/,
    async (ctx) => {
      await ctx.answerCallbackQuery();

      if (!ctx.from) return;

      const filter = ctx.match[1];
      const offset = Number(ctx.match[2]);

      if (
        !Number.isSafeInteger(offset) ||
        offset < 0 ||
        offset > 100000 ||
        offset % 6 !== 0
      ) {
        await ctx.reply("⚠️ درخواست صفحه‌بندی معتبر نیست.");
        return;
      }

      try {
        const response = await callAdminApi(
          env,
          String(ctx.from.id),
          `/users?filter=${filter}&offset=${offset}`,
        );

        if (!response.ok) {
          await ctx.reply("⚠️ دریافت کاربران با خطا مواجه شد.");
          return;
        }

        const result = (await response.json()) as UsersResponse;

        if (
          !result.success ||
          !Array.isArray(result.users) ||
          (result.nextOffset !== null &&
            (!Number.isSafeInteger(result.nextOffset) ||
              result.nextOffset !== offset + result.users.length))
        ) {
          await ctx.reply("⚠️ اطلاعات دریافتی معتبر نیست.");
          return;
        }

        await ctx.replyWithRichMessage(
          buildUsersMessage(
            result.users,
            filter,
            offset,
            result.hasMore,
            result.nextOffset,
          ),
        );
      } catch (error) {
        console.error("User list request failed:", error);
        await ctx.reply("⚠️ دریافت کاربران امکان‌پذیر نیست.");
      }
    },
  );

  bot.callbackQuery(/^admin:user:(\d{1,20})$/, async (ctx) => {
    await ctx.answerCallbackQuery();

    if (!ctx.from) return;

    const telegramUserId = ctx.match[1];

    try {
      const response = await callAdminApi(
        env,
        String(ctx.from.id),
        `/users/${telegramUserId}`,
      );

      if (!response.ok) {
        await ctx.reply("⚠️ دریافت جزئیات کاربر با خطا مواجه شد.");
        return;
      }

      const result = (await response.json()) as UserDetailResponse;

      if (
        !result.success ||
        !result.user ||
        !result.stats ||
        !Array.isArray(result.completedAmounts) ||
        !Array.isArray(result.recentOrders)
      ) {
        await ctx.reply("⚠️ اطلاعات دریافتی کاربر معتبر نیست.");
        return;
      }

      const profilePhotoFileId = await getUserProfilePhotoFileId(
        bot,
        result.user.telegramUserId,
      );

      await ctx.replyWithRichMessage(
        buildUserDetailMessage(result, profilePhotoFileId),
      );
    } catch (error) {
      console.error("Fetching user details failed:", error);
      await ctx.reply("⚠️ دریافت جزئیات کاربر امکان‌پذیر نیست.");
    }
  });

  bot.callbackQuery(/^admin:user:orders:(\d{1,20}):(\d{1,6})$/, async (ctx) => {
    await ctx.answerCallbackQuery();

    if (!ctx.from) return;

    const telegramUserId = ctx.match[1];
    const offset = Number(ctx.match[2]);

    if (
      !Number.isSafeInteger(offset) ||
      offset < 0 ||
      offset > 100000 ||
      offset % 6 !== 0
    ) {
      await ctx.reply("⚠️ درخواست صفحه‌بندی معتبر نیست.");
      return;
    }

    try {
      const path = `/users/${telegramUserId}/orders?limit=6&offset=${offset}`;

      const response = await callAdminApi(env, String(ctx.from.id), path);

      if (!response.ok) {
        await ctx.reply("⚠️ دریافت سفارش‌های کاربر با خطا مواجه شد.");
        return;
      }

      const result = (await response.json()) as OrdersResponse;

      if (
        !result.success ||
        !Array.isArray(result.orders) ||
        (result.nextOffset !== null &&
          result.nextOffset !== undefined &&
          result.nextOffset !== offset + result.orders.length)
      ) {
        await ctx.reply("⚠️ اطلاعات سفارش‌ها معتبر نیست.");
        return;
      }

      if (result.orders.length === 0) {
        await ctx.reply("📭 سفارش دیگری برای نمایش وجود ندارد.");
        return;
      }

      const pagination =
        result.hasMore &&
        result.nextOffset !== null &&
        result.nextOffset !== undefined
          ? {
              text: "📚 نمایش سفارش‌های بعدی",
              callbackData: `admin:user:orders:${telegramUserId}:${result.nextOffset}`,
            }
          : undefined;

      await ctx.replyWithRichMessage(
        buildOrdersMessage(result.orders, {
          title: "📦 تمام سفارش‌های کاربر",
          description:
            `سفارش‌های کاربر ${telegramUserId}\n` +
            `ردیف ${offset + 1} تا ${offset + result.orders.length}`,
          emptyText: "📭 این کاربر سفارشی ثبت نکرده است.",
          pagination,
        }),
      );
    } catch (error) {
      console.error("Fetching user orders failed:", error);
      await ctx.reply("⚠️ دریافت سفارش‌های کاربر امکان‌پذیر نیست.");
    }
  });

  bot.callbackQuery(/^admin:order:(.+)$/, async (ctx) => {
    await ctx.answerCallbackQuery();

    if (!ctx.from) {
      return;
    }

    const orderId = ctx.match[1];

    if (!orderId) {
      await ctx.reply("⚠️ شناسه سفارش معتبر نیست.");
      return;
    }

    try {
      const response = await callAdminApi(
        env,
        String(ctx.from.id),
        `/orders/${encodeURIComponent(orderId)}`,
      );

      if (!response.ok) {
        await ctx.reply("⚠️ اطلاعات این سفارش دریافت نشد.");
        return;
      }

      const result = (await response.json()) as OrderDetailResponse;

      if (
        !result.success ||
        !result.order ||
        !Array.isArray(result.items) ||
        !Array.isArray(result.payments) ||
        !Array.isArray(result.statusHistory)
      ) {
        await ctx.reply("⚠️ اطلاعات دریافتی سفارش معتبر نیست.");
        return;
      }

      const adminNames = await resolveAdminNames(bot, result.statusHistory);

      await ctx.replyWithRichMessage(
        buildOrderDetailMessage(result, adminNames),
      );
    } catch (error) {
      console.error("Fetching order details failed:", error);

      await ctx.reply("⚠️ دریافت جزئیات سفارش با خطا مواجه شد.");
    }
  });

  bot.callbackQuery("admin:home", async (ctx) => {
    await ctx.answerCallbackQuery();

    await ctx.editMessageText(
      "🔐 منوی اصلی پنل مدیریت\n\nبرای انتخاب بخش، از منوی پایین استفاده کنید.",
      {
        reply_markup: {
          inline_keyboard: [],
        },
      },
    );
  });

  bot.callbackQuery(/^admin:action:/, async (ctx) => {
    await ctx.answerCallbackQuery("این قابلیت در مراحل بعدی فعال خواهد شد.");
  });

  bot.catch((error) => {
    console.error("Admin bot update failed:", error.message);
  });

  return bot;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "GET") {
      return new Response("ORIGINAL NET Admin Bot is running.");
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", {
        status: 405,
      });
    }

    if (
      !env.ADMIN_BOT_TOKEN ||
      !env.ADMIN_WEBHOOK_SECRET ||
      !env.ADMIN_API_SECRET ||
      !env.ADMIN_API
    ) {
      return new Response("Bot configuration is incomplete.", {
        status: 500,
      });
    }

    const receivedSecret = request.headers.get(
      "X-Telegram-Bot-Api-Secret-Token",
    );

    if (receivedSecret !== env.ADMIN_WEBHOOK_SECRET) {
      return new Response("Unauthorized", {
        status: 401,
      });
    }

    const bot = createBot(env);
    const handleUpdate = webhookCallback(bot, "cloudflare-mod");

    return handleUpdate(request);
  },
};
