import { serializeQueryParams } from './serializeQueryParams.utils';

describe('serializeQueryParams', () => {
    describe('primitives', () => {
        it('should serialize string values', () => {
            const result = serializeQueryParams({ name: 'John' });
            expect(result).toBe('name=John');
        });

        it('should serialize number values', () => {
            const result = serializeQueryParams({ age: 30 });
            expect(result).toBe('age=30');
        });

        it('should serialize boolean values', () => {
            const result = serializeQueryParams({ active: true });
            expect(result).toBe('active=true');
        });

        it('should handle multiple primitive parameters', () => {
            const result = serializeQueryParams({
                name: 'John',
                age: 30,
                active: true,
            });

            const pairs = result.split('&');
            expect(pairs).toHaveLength(3);
            expect(pairs).toContain('name=John');
            expect(pairs).toContain('age=30');
            expect(pairs).toContain('active=true');
        });
    });

    describe('null and undefined', () => {
        it('should skip undefined values', () => {
            const result = serializeQueryParams({
                name: 'John',
                email: undefined,
                age: 30,
            });

            expect(result).not.toContain('email');
            expect(result).toContain('name=John');
            expect(result).toContain('age=30');
        });

        it('should skip null values', () => {
            const result = serializeQueryParams({
                name: 'John',
                email: null,
                age: 30,
            });

            expect(result).not.toContain('email');
            expect(result).toContain('name=John');
            expect(result).toContain('age=30');
        });

        it('should return empty string when all values are null or undefined', () => {
            const result = serializeQueryParams({
                email: null,
                phone: undefined,
            });

            expect(result).toBe('');
        });
    });

    describe('Date objects', () => {
        it('should serialize Date as ISO string', () => {
            const date = new Date('2024-01-15T10:30:00Z');
            const result = serializeQueryParams({ date });

            expect(result).toContain('date=2024-01-15T10%3A30%3A00.000Z');
        });

        it('should handle multiple dates', () => {
            const date1 = new Date('2024-01-15T10:30:00Z');
            const date2 = new Date('2024-01-16T15:45:00Z');

            const result = serializeQueryParams({
                startDate: date1,
                endDate: date2,
            });

            expect(result).toContain('startDate=2024-01-15T10%3A30%3A00.000Z');
            expect(result).toContain('endDate=2024-01-16T15%3A45%3A00.000Z');
        });
    });

    describe('arrays', () => {
        it('should serialize array of primitives', () => {
            const result = serializeQueryParams({
                tags: ['a', 'b', 'c'],
            });

            expect(result).toContain('tags%5B%5D=a');
            expect(result).toContain('tags%5B%5D=b');
            expect(result).toContain('tags%5B%5D=c');
        });

        it('should serialize array of numbers', () => {
            const result = serializeQueryParams({
                ids: [1, 2, 3],
            });

            expect(result).toContain('ids%5B%5D=1');
            expect(result).toContain('ids%5B%5D=2');
            expect(result).toContain('ids%5B%5D=3');
        });

        it('should skip null and undefined in arrays', () => {
            const result = serializeQueryParams({
                tags: ['a', null, 'b', undefined, 'c'],
            });

            const pairs = result.split('&');
            expect(pairs).toHaveLength(3);
            expect(result).toContain('tags%5B%5D=a');
            expect(result).toContain('tags%5B%5D=b');
            expect(result).toContain('tags%5B%5D=c');
        });

        it('should serialize array with indexed keys for objects', () => {
            const result = serializeQueryParams({
                items: [{ name: 'item1' }, { name: 'item2' }],
            });

            expect(result).toContain('items%5B0%5D%5Bname%5D=item1');
            expect(result).toContain('items%5B1%5D%5Bname%5D=item2');
        });

        it('should handle empty array', () => {
            const result = serializeQueryParams({
                tags: [],
                name: 'test',
            });

            expect(result).toBe('name=test');
        });
    });

    describe('nested objects', () => {
        it('should serialize nested object properties', () => {
            const result = serializeQueryParams({
                user: {
                    name: 'John',
                    email: 'john@example.com',
                },
            });

            expect(result).toContain('user%5Bname%5D=John');
            expect(result).toContain('user%5Bemail%5D=john%40example.com');
        });

        it('should serialize deeply nested objects', () => {
            const result = serializeQueryParams({
                user: {
                    profile: {
                        firstName: 'John',
                        lastName: 'Doe',
                    },
                },
            });

            expect(result).toContain('user%5Bprofile%5D%5BfirstName%5D=John');
            expect(result).toContain('user%5Bprofile%5D%5BlastName%5D=Doe');
        });

        it('should skip null values in nested objects', () => {
            const result = serializeQueryParams({
                user: {
                    name: 'John',
                    email: null,
                    phone: undefined,
                },
            });

            expect(result).toContain('user%5Bname%5D=John');
            expect(result).not.toContain('email');
            expect(result).not.toContain('phone');
        });

        it('should handle empty nested objects', () => {
            const result = serializeQueryParams({
                user: {},
                name: 'test',
            });

            expect(result).toBe('name=test');
        });
    });

    describe('complex nested structures', () => {
        it('should serialize array of objects with nested properties', () => {
            const result = serializeQueryParams({
                items: [
                    { id: 1, name: 'Item 1' },
                    { id: 2, name: 'Item 2' },
                ],
            });

            expect(result).toContain('items%5B0%5D%5Bid%5D=1');
            expect(result).toContain('items%5B0%5D%5Bname%5D=Item%201');
            expect(result).toContain('items%5B1%5D%5Bid%5D=2');
            expect(result).toContain('items%5B1%5D%5Bname%5D=Item%202');
        });

        it('should handle mixed nested structures', () => {
            const result = serializeQueryParams({
                name: 'John',
                filters: {
                    status: 'active',
                    tags: ['a', 'b'],
                },
                limit: 10,
            });

            expect(result).toContain('name=John');
            expect(result).toContain('filters%5Bstatus%5D=active');
            expect(result).toContain('filters%5Btags%5D%5B%5D=a');
            expect(result).toContain('filters%5Btags%5D%5B%5D=b');
            expect(result).toContain('limit=10');
        });

        it('should serialize complex real-world filter object', () => {
            const result = serializeQueryParams({
                page: 1,
                limit: 20,
                search: 'test',
                filters: {
                    status: 'active',
                    dateRange: {
                        start: new Date('2024-01-01T00:00:00Z'),
                        end: new Date('2024-12-31T23:59:59Z'),
                    },
                    tags: ['art', 'painting'],
                },
            });

            expect(result).toContain('page=1');
            expect(result).toContain('limit=20');
            expect(result).toContain('search=test');
            expect(result).toContain('filters%5Bstatus%5D=active');
            expect(result).toContain('filters%5BdateRange%5D%5Bstart%5D=2024-01-01T00%3A00%3A00.000Z');
            expect(result).toContain('filters%5BdateRange%5D%5Bend%5D=2024-12-31T23%3A59%3A59.000Z');
            expect(result).toContain('filters%5Btags%5D%5B%5D=art');
            expect(result).toContain('filters%5Btags%5D%5B%5D=painting');
        });
    });

    describe('URL encoding', () => {
        it('should encode special characters', () => {
            const result = serializeQueryParams({
                query: 'hello world',
                email: 'user@example.com',
            });

            expect(result).toContain('query=hello%20world');
            expect(result).toContain('email=user%40example.com');
        });

        it('should encode symbols in nested keys', () => {
            const result = serializeQueryParams({
                user: {
                    'first name': 'John',
                    email_address: 'john@example.com',
                },
            });

            expect(result).toContain('user%5Bfirst%20name%5D=John');
            expect(result).toContain('user%5Bemail_address%5D=john%40example.com');
        });

        it('should handle unicode characters', () => {
            const result = serializeQueryParams({
                name: 'Юлія',
                city: '北京',
            });

            expect(result).toContain('name=%D0%AE%D0%BB%D1%96%D1%8F');
            expect(result).toContain('city=%E5%8C%97%E4%BA%AC');
        });
    });

    describe('edge cases', () => {
        it('should handle empty params object', () => {
            const result = serializeQueryParams({});
            expect(result).toBe('');
        });

        it('should handle single parameter', () => {
            const result = serializeQueryParams({ name: 'John' });
            expect(result).toBe('name=John');
        });

        it('should handle zero as value', () => {
            const result = serializeQueryParams({ count: 0 });
            expect(result).toBe('count=0');
        });

        it('should handle false as value', () => {
            const result = serializeQueryParams({ active: false });
            expect(result).toBe('active=false');
        });

        it('should handle empty string as value', () => {
            const result = serializeQueryParams({ name: '' });
            expect(result).toBe('name=');
        });

        it('should handle array with single element', () => {
            const result = serializeQueryParams({ tags: ['single'] });
            expect(result).toBe('tags%5B%5D=single');
        });

        it('should maintain order of parameters', () => {
            const result = serializeQueryParams({
                z: 'last',
                a: 'first',
                m: 'middle',
            });

            const pairs = result.split('&');
            const keys = pairs.map((p) => p.split('=')[0].split('%5B')[0]);

            // Object.entries maintains insertion order
            expect(keys[0]).toBe('z');
            expect(keys[1]).toBe('a');
            expect(keys[2]).toBe('m');
        });
    });
});
