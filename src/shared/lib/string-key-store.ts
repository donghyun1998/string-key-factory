/**
 * @module string-key-store
 *
 * 문자열 키에 **컴파일 타임 브랜드**를 부여하는 범용 툴킷.
 *
 * - `defineKeyStore(tag, formatters)` → 키 생성 팩토리 반환
 * - 팩토리의 모든 leaf 함수는 plain `string` 대신 `BrandedKey<Tag>`를 반환
 * - `InferKey<typeof store>`로 branded key 타입 추출
 * - flat / nested 구조 모두 지원
 * - `_tag` 프로퍼티로 런타임에 브랜드 태그 확인 가능
 *
 * @example
 * ```ts
 * const userKeys = defineKeyStore("UserId", {
 *   fromUuid: (uuid: string): string => `user:${uuid}`,
 * });
 * type UserId = InferKey<typeof userKeys>;
 *
 * userKeys.fromUuid("abc") // UserId (= BrandedKey<"UserId">)
 * userKeys._tag             // "UserId"
 * ```
 */

// ============================================================================
// Branded Type
// ============================================================================

declare const __brand: unique symbol;

/**
 * `string & { readonly [__brand]: Tag }`.
 *
 * - `string`을 기대하는 곳에 그대로 사용 가능 (상위 호환)
 * - plain `string`은 이 타입에 할당 불가 (하위 차단)
 * - 다른 Tag의 `BrandedKey`도 할당 불가 (크로스 브랜드 차단)
 * - 런타임에는 `__brand` 프로퍼티가 존재하지 않으므로 오버헤드 없음
 */
export type BrandedKey<Tag extends string> = string & {
  readonly [__brand]: Tag;
};

// ============================================================================
// Recursive Type Utilities
// ============================================================================

/**
 * 팩토리 입력의 각 leaf 함수 반환 타입을 `BrandedKey<Tag>`로 재귀 교체한다.
 *
 * - 함수(`(...args) => string`) → 반환 타입만 `BrandedKey<Tag>`로 교체
 * - 중첩 객체 → 재귀적으로 내려감
 *
 * 정의 시에는 `(): string`을 반환하면 되고,
 * 소비 시에는 자동으로 `(): BrandedKey<Tag>`를 받게 된다.
 */
type BrandFormatters<Tag extends string, T> = {
  readonly [K in keyof T]: T[K] extends (...args: infer A) => string
    ? (...args: A) => BrandedKey<Tag>
    : T[K] extends Record<string, unknown>
      ? BrandFormatters<Tag, T[K]>
      : never;
};

/**
 * 팩토리 트리에서 leaf 함수의 반환 타입을 재귀적으로 추출한다.
 */
type ExtractBrandedKey<T> = T extends (...args: never[]) => infer R
  ? R
  : T extends Record<string, unknown>
    ? ExtractBrandedKey<T[keyof T]>
    : never;

/**
 * `type UserId = InferKey<typeof userKeys>` 한 줄로
 * 팩토리에서 branded key 타입을 추출한다.
 */
export type InferKey<T extends Record<string, unknown>> = ExtractBrandedKey<
  T[keyof T]
>;

// ============================================================================
// Factory
// ============================================================================

/**
 * Branded key store를 정의한다.
 *
 * plain `string`을 반환하는 함수(또는 중첩 객체)를 넘기면,
 * 반환 타입만 `BrandedKey<Tag>`로 교체된 팩토리 객체를 돌려준다.
 *
 * @param _tag - 브랜드 태그. 타입 추론 + `_tag` 프로퍼티로 노출.
 * @param formatters - 키 생성 함수(또는 중첩 객체)들의 레코드.
 */
export function defineKeyStore<
  Tag extends string,
  T extends Record<string, unknown>,
>(_tag: Tag, formatters: T): BrandFormatters<Tag, T> & { readonly _tag: Tag } {
  return Object.assign({ _tag }, formatters) as unknown as BrandFormatters<
    Tag,
    T
  > & { readonly _tag: Tag };
}
