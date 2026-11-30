export class PersistenceError extends Error {
    constructor(message = 'Persistence state is invalid') {
        super(message);
    }
}
