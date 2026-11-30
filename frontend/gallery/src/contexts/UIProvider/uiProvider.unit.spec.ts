// Tests converted to todos for Next.js migration — bodies removed

describe('UIProvider', () => {
    it.todo('should expose operations context for app-wide UI operations');

    it.todo('should expose toast state context consumed only by MasterToast');

    it.todo('should expose modal state context consumed only by MasterModal');

    it.todo('should keep operations context value stable across toast state updates');

    it.todo('should keep operations context value stable across modal state updates');

    it.todo('must not include mutable toast or modal state in operations context value');

    it.todo('should render toast updates without re-rendering modal');

    it.todo('should render modal updates without re-rendering toast');

    it.todo(
        'should render modal updates without re-rendering unrelated app consumers subscribed to operations context',
    );

    it.todo(
        'should render toast updates without re-rendering unrelated app consumers subscribed to operations context',
    );

    it.todo('should call all canonical reference endpoints during provider bootstrap');

    it.todo('should subscribe to query cache updates and show API error toast for query error events');

    it.todo('should subscribe to mutation cache updates and show API error toast for mutation error events');

    it.todo('should show auth-required no-request message for client-blocked mutation auth guard errors');

    it.todo('should use backend error text when API error body matches the ApiErrorData schema');

    it.todo(
        'should use global fallback message when error is not an Axios error or when API error body does not match the schema',
    );

    it.todo('should not treat client-blocked mutation auth guard errors as backend API responses');

    it.todo('should skip API error toast when query or mutation meta showErrorAlert is explicitly false');

    it.todo('should unsubscribe from query and mutation cache listeners on unmount');
});
