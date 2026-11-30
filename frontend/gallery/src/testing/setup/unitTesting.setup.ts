import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';
import { createElement, type ComponentType } from 'react';

jest.mock(
    '@mui/x-data-grid-pro',
    () => ({
        DataGridPro: (props: { 'aria-label'?: string; rows?: Array<Record<string, unknown>> }) =>
            createElement(
                'div',
                { 'aria-label': props['aria-label'] },
                (props.rows || []).map((row, index) =>
                    createElement('div', { key: String(row.id ?? row.userid ?? row.senderId ?? index) }),
                ),
            ),
        GridActionsCellItem: ({
            component,
            label,
            ...rest
        }: {
            component?: string | ComponentType<Record<string, unknown>>;
            label?: string;
            [key: string]: unknown;
        }) => {
            const Element = component || 'button';
            const extraProps = Element === 'button' ? { type: 'button' } : {};

            return createElement(Element, { ...extraProps, ...rest }, label || null);
        },
    }),
    { virtual: true },
);

const localStorageMock: Storage = {
    getItem: jest.fn(() => null),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn(),
    key: jest.fn(() => ''),
    length: 0,
};

const mediaElementPlayMock = jest.fn(() => Promise.resolve());
const mediaElementPauseMock = jest.fn(() => undefined);
const mediaElementLoadMock = jest.fn(() => undefined);

beforeAll(() => {
    Object.defineProperty(window, 'localStorage', { value: localStorageMock });
    Object.defineProperty(window.HTMLMediaElement.prototype, 'play', {
        configurable: true,
        value: mediaElementPlayMock,
        writable: true,
    });
    Object.defineProperty(window.HTMLMediaElement.prototype, 'pause', {
        configurable: true,
        value: mediaElementPauseMock,
        writable: true,
    });
    Object.defineProperty(window.HTMLMediaElement.prototype, 'load', {
        configurable: true,
        value: mediaElementLoadMock,
        writable: true,
    });
});

afterEach(() => {
    cleanup();
    jest.resetAllMocks();
});
