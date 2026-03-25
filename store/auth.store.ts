import { getCurrentUser } from "@/lib/appwrite";
import type { User } from "@/type";
import { handleError } from "@/utils/handleError";
import { create } from "zustand";

type AuthState = {
	isAuthenticated: boolean;
	user: User | null;
	isLoading: boolean;

	setIsAuthenticated: (value: boolean) => void;
	setUser: (user: User) => void;
	setIsLoading: (loading: boolean) => void;
	fetchAuthenticatedUser: () => Promise<void>;
};

const useAuthStore = create<AuthState>((set) => ({
	isAuthenticated: false,
	user: null,
	isLoading: false,

	setIsAuthenticated: (value) => set({ isAuthenticated: value }),
	setUser: (user) => set({ user }),
	setIsLoading: (value: boolean) => set({ isLoading: value }),

	fetchAuthenticatedUser: async () => {
		try {
			set({ isLoading: true });
			const user = await getCurrentUser();

			if (!user) {
				handleError("User not found");
				set({ isAuthenticated: false, user: null });
			}

			set({ isAuthenticated: true, user: user as unknown as User });
		} catch (err) {
			handleError(err);
		} finally {
			set({ isLoading: false });
		}
	},
}));

export default useAuthStore;
