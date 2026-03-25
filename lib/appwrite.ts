import type { CreateUserParams, SignInParams } from "@/type";
import { handleError } from "@/utils/handleError";
import {
	Account,
	Avatars,
	Client,
	Databases,
	ID,
	Query,
} from "react-native-appwrite";

export const appwriteConfig = {
	endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT,
	projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID,
	platform: "com.burger.king",
	databaseId: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID,
	userTableId: process.env.EXPO_PUBLIC_APPWRITE_USER_TABLE_ID,
};

export const client = new Client();

client
	.setEndpoint(appwriteConfig.endpoint!)
	.setProject(appwriteConfig.projectId!)
	.setPlatform(appwriteConfig.platform);

export const account = new Account(client);
export const databases = new Databases(client);
export const avatars = new Avatars(client);

export async function createUser({ name, email, password }: CreateUserParams) {
	try {
		const newAccount = account.create({
			userId: ID.unique(),
			email,
			password,
			name,
		});

		if (!newAccount) handleError("Trouble creating new account");

		const newUser = await databases.createDocument({
			databaseId: appwriteConfig.databaseId!,
			collectionId: appwriteConfig.userTableId!,
			documentId: ID.unique(),
			data: {
				name,
				email,
				accountId: (await newAccount).$id,
			},
		});

		await signIn({ email, password });
		return newUser;
	} catch (err) {
		if (err instanceof Error) handleError(err);
	}
}

export async function signIn({ email, password }: SignInParams) {
	try {
		const session = await account.createEmailPasswordSession({
			email,
			password,
		});
	} catch (err) {
		if (err instanceof Error) handleError(err);
	}
}

export async function getCurrentUser() {
	try {
		const currentAccount = await account.get();

		if (!currentAccount) {
			handleError("currentAccount not found");
		}

		const currentUser = await databases.listDocuments({
			databaseId: appwriteConfig.databaseId!,
			collectionId: appwriteConfig.userTableId!,
			queries: [Query.equal("accountId", (await currentAccount).$id)],
		});

		if (!currentUser) {
			handleError("currentUser not found");
		}

		return currentUser.documents[0];
	} catch (err) {
		if (err instanceof Error) handleError(err);
	}
}
