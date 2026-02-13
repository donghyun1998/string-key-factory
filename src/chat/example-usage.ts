import { messageKeys, roomKeys, userKeys } from "./keys/chat-keys";

import type { MessageId, RoomId, UserId } from "./keys/chat-keys";

// ── 키 생성 ────────────────────────────────────────────────

const alice = userKeys.fromUuid("550e8400");
const dmRoom = roomKeys.direct("alice-uuid", "bob-uuid");
const msg = messageKeys.fromSnowflake("1234567890");

// ── 유즈케이스: sendMessage 파라미터 순서 실수 방지 ─────────
//
// roomId, userId가 둘 다 string이면 순서를 바꿔도 컴파일러가 모른다.
// branded key면 바꾸는 순간 빨간줄.

function sendMessage(roomId: RoomId, senderId: UserId, text: string): void {
  console.log(`[${roomId}] ${senderId}: ${text}`);
}

sendMessage(dmRoom, alice, "hello!");

// 순서 뒤바뀌면 타입 에러 발생
sendMessage(alice, dmRoom, "hello!");

// ── 유즈케이스: 삭제 API에서 ID 종류 혼동 방지 ──────────────
//
// deleteMessage(roomId) → 방이 날아감
// deleteRoom(messageId) → 메시지를 방으로 착각

function deleteMessage(id: MessageId): void {
  /* ... */
}
function deleteRoom(id: RoomId): void {
  /* ... */
}

deleteMessage(msg);
deleteRoom(dmRoom);

// MessageId를 RoomId 자리에 넘기면 타입에러 발생
deleteMessage(dmRoom);
// RoomId를 MessageId 자리에 넘기면 타입에러 발생
deleteRoom(msg);

// ── 유즈케이스: plain string 차단 ───────────────────────────
//
// DB에서 꺼낸 raw string을 그대로 넘기면 에러.
// 반드시 팩토리를 거쳐야 branded key가 된다.

const rawId: string = "msg:1234567890";

// 하드코딩 string을 MessageId 자리에 넘기면 타입에러 발생
deleteMessage(rawId);

// ── string을 기대하는 곳엔 그대로 사용 가능 ─────────────────

document.getElementById(msg); // OK — BrandedKey는 string 서브타입
localStorage.setItem("last-room", dmRoom); // OK
