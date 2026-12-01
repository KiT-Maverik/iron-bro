import { useCurrentUser, useLogin, useLogout, useRegister } from '@iron-bro/api-hooks';

export const useAuthSession = () => {
    const currentUserQuery = useCurrentUser();
    const loginMutation = useLogin();
    const logoutMutation = useLogout();
    const registerMutation = useRegister();

    return {
        currentUser: currentUserQuery.currentUser,
        getCurrentUser: currentUserQuery.getCurrentUser,
        isAuthenticated: Boolean(currentUserQuery.currentUser),
        login: loginMutation.login,
        logout: logoutMutation.logout,
        register: registerMutation.register,
    } as const;
};
