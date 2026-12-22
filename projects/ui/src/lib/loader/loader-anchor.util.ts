let nextLoaderHostId = 0;

export const nextLoaderHostToken = (): string => `st-loader-host-${++nextLoaderHostId}`;

export const loaderAnchorName = (token: string): string => `--${token}`;
