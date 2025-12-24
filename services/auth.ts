import { FirebaseError } from "firebase/app"
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "firebase/auth"
import { doc, serverTimestamp, setDoc } from "firebase/firestore"
import { auth, firestore } from "@/services/firebase"

type RegisterPayload = {
  email: string
  password: string
  displayName: string
}

export const loginWithEmail = (email: string, password: string) => signInWithEmailAndPassword(auth, email, password)

export const registerWithEmail = async ({ email, password, displayName }: RegisterPayload) => {
  const credential = await createUserWithEmailAndPassword(auth, email, password)

  if (displayName) {
    await updateProfile(credential.user, { displayName })
  }

  await setDoc(doc(firestore, "users", credential.user.uid), {
    uid: credential.user.uid,
    email,
    displayName,
    createdAt: serverTimestamp(),
  })

  return credential
}

export const getAuthErrorMessage = (error: unknown) => {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case "auth/invalid-email":
        return "Please enter a valid email."
      case "auth/user-not-found":
      case "auth/invalid-credential":
      case "auth/wrong-password":
        return "Incorrect email or password."
      case "auth/email-already-in-use":
        return "This email is already registered."
      case "auth/weak-password":
        return "Password should be at least 6 characters."
      case "auth/network-request-failed":
        return "Network error. Check your connection."
      default:
        return error.message
    }
  }

  return "Something went wrong. Please try again."
}
