"use server";

import { cookies } from "next/headers";

export async function setLoginCookie(value: string) {
    const cookieStore = await cookies();
    cookieStore.set("sessionId", value);
}