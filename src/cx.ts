// ponytail: 単純連結。利用側の className で上書きが要るなら tailwind-merge を入れる。
export const cx = (...c: (string | false | null | undefined)[]): string => c.filter(Boolean).join(" ");
