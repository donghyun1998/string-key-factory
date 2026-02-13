/**
 * 채팅 앱 도메인의 문자열 키.
 *
 * UserId, RoomId, MessageId — 전부 string이지만
 * sendMessage(roomId, userId, text)에서 순서만 바꿔도
 * 다른 방에 메시지가 날아가는 사일런트 버그가 발생한다.
 *
 * → branded key로 컴파일 타임에 파라미터 혼용을 차단.
 */

import { defineKeyStore } from "../../shared/lib/string-key-store";

import type { InferKey } from "../../shared/lib/string-key-store";

// ── UserId ─────────────────────────────────────────────────

export const userKeys = defineKeyStore("UserId", {
  fromUuid: (uuid: string): string => `user:${uuid}`,
  anonymous: (sessionId: string): string => `anon:${sessionId}`,
});

export type UserId = InferKey<typeof userKeys>;

// ── RoomId ─────────────────────────────────────────────────

export const roomKeys = defineKeyStore("RoomId", {
  direct: (userA: string, userB: string): string =>
    `dm:${[userA, userB].sort().join("+")}`,
  group: (groupId: string): string => `group:${groupId}`,
  channel: (workspace: string, slug: string): string =>
    `ch:${workspace}:${slug}`,
});

export type RoomId = InferKey<typeof roomKeys>;

// ── MessageId ──────────────────────────────────────────────

export const messageKeys = defineKeyStore("MessageId", {
  /** snowflake 기반 ID */
  fromSnowflake: (snowflake: string): string => `msg:${snowflake}`,
  /** 낙관적 업데이트용 임시 ID */
  optimistic: (nonce: string): string => `msg:~${nonce}`,
  /** self-reference: 답장 메시지의 합성 키 */
  reply: (parentSnowflake: string, snowflake: string): string =>
    `${messageKeys.fromSnowflake(parentSnowflake)}→${messageKeys.fromSnowflake(snowflake)}`,
});

export type MessageId = InferKey<typeof messageKeys>;
