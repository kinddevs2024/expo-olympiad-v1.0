import { useState, useEffect } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from "../../context/TranslationContext";
import { GOOGLE_CLIENT_ID } from "../../utils/constants";

WebBrowser.maybeCompleteAuthSession();

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    secondName: "",
  });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [notification, setNotification] = useState(null);
  const { login, register, loginWithGoogle } = useAuth();
  const { initializeFromGoogleLocale } = useTranslation();
  const router = useRouter();

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: GOOGLE_CLIENT_ID,
      scopes: ['openid', 'profile', 'email'],
      redirectUri: AuthSession.makeRedirectUri(),
    },
    {
      authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
    }
  );

  useEffect(() => {
    if (response?.type === 'success') {
      handleGoogleSuccess(response.authentication.accessToken);
    }
  }, [response]);

  const handleChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async () => {
    setLoading(true);
    setNotification(null);

    if (!isLogin) {
      if (formData.password !== formData.confirmPassword) {
        setNotification({ message: "Passwords do not match", type: "error" });
        setLoading(false);
        return;
      }
      if (formData.password.length < 6) {
        setNotification({
          message: "Password must be at least 6 characters",
          type: "error",
        });
        setLoading(false);
        return;
      }
    }

    try {
      let result;
      if (isLogin) {
        result = await login(formData.email, formData.password);
      } else {
        const fullName = `${formData.firstName || ""} ${formData.secondName || ""}`.trim();
        if (!fullName) {
          setNotification({
            message: "First name and second name are required",
            type: "error",
          });
          setLoading(false);
          return;
        }

        const registerData = {
          email: formData.email,
          password: formData.password,
          name: fullName,
          firstName: formData.firstName || "",
          secondName: formData.secondName || "",
          phone: null,
        };

        result = await register(registerData);
      }

      if (result.success) {
        if (!isLogin) {
          router.replace("/complete-profile");
        } else {
          router.replace("/dashboard");
        }
      } else {
        setNotification({ message: result.error, type: "error" });
      }
    } catch (error) {
      setNotification({
        message: "An error occurred. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (accessToken) => {
    setGoogleLoading(true);
    setNotification(null);

    try {
      const userInfoResponse = await fetch(
        "https://www.googleapis.com/oauth2/v2/userinfo",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!userInfoResponse.ok) {
        throw new Error("Failed to fetch user info from Google");
      }

      const userInfo = await userInfoResponse.json();
      initializeFromGoogleLocale(userInfo.locale);

      const result = await loginWithGoogle(accessToken);

      if (result.success) {
        router.replace("/dashboard");
      } else {
        setNotification({ message: result.error, type: "error" });
      }
    } catch (error) {
      setNotification({
        message: "Google login failed. Please try again.",
        type: "error",
      });
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    promptAsync();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.formContainer}>
        <Text style={styles.title}>{isLogin ? "Login" : "Register"}</Text>

        {notification && (
          <View style={[styles.notification, notification.type === "error" ? styles.error : styles.success]}>
            <Text style={styles.notificationText}>{notification.message}</Text>
          </View>
        )}

        {!isLogin && (
          <>
            <TextInput
              style={styles.input}
              placeholder="First Name"
              placeholderTextColor="#666"
              value={formData.firstName}
              onChangeText={(value) => handleChange("firstName", value)}
            />
            <TextInput
              style={styles.input}
              placeholder="Last Name"
              placeholderTextColor="#666"
              value={formData.secondName}
              onChangeText={(value) => handleChange("secondName", value)}
            />
          </>
        )}

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#666"
          value={formData.email}
          onChangeText={(value) => handleChange("email", value)}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#666"
          value={formData.password}
          onChangeText={(value) => handleChange("password", value)}
          secureTextEntry
        />

        {!isLogin && (
          <TextInput
            style={styles.input}
            placeholder="Confirm Password"
            placeholderTextColor="#666"
            value={formData.confirmPassword}
            onChangeText={(value) => handleChange("confirmPassword", value)}
            secureTextEntry
          />
        )}

        <Pressable
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{isLogin ? "Login" : "Register"}</Text>
          )}
        </Pressable>

        <Pressable
          style={[styles.googleButton, googleLoading && styles.buttonDisabled]}
          onPress={handleGoogleLogin}
          disabled={googleLoading || !request}
        >
          {googleLoading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.googleButtonText}>Continue with Google</Text>
          )}
        </Pressable>

        <Pressable
          style={styles.switchButton}
          onPress={() => {
            setIsLogin(!isLogin);
            setNotification(null);
          }}
        >
          <Text style={styles.switchText}>
            {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  contentContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
  },
  formContainer: {
    width: "100%",
    maxWidth: 400,
    alignSelf: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 30,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#141414",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 8,
    padding: 15,
    color: "#ffffff",
    fontSize: 16,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#ffffff",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 15,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "600",
  },
  googleButton: {
    backgroundColor: "#ffffff",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 15,
  },
  googleButtonText: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "600",
  },
  switchButton: {
    marginTop: 20,
    alignItems: "center",
  },
  switchText: {
    color: "#a0a0a0",
    fontSize: 14,
  },
  notification: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  error: {
    backgroundColor: "rgba(255, 0, 0, 0.2)",
  },
  success: {
    backgroundColor: "rgba(0, 255, 0, 0.2)",
  },
  notificationText: {
    color: "#ffffff",
    fontSize: 14,
  },
});

export default Auth;

