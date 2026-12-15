const NICKNAME = /^[\p{L}\p{N}_-]+( [\p{L}\p{N}_-]+)*$/u
const MIN_LENGTH = 3
export const MAX_NICKNAME_LENGTH = 16

export function isValidNickname(nickname: string) {
  return (
    nickname.length >= MIN_LENGTH &&
    nickname.length <= MAX_NICKNAME_LENGTH &&
    NICKNAME.test(nickname)
  )
}
