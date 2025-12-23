import { useEffect } from 'react';
import { Redirect, useRouter } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { USER_ROLES } from '../utils/constants';

const ProtectedRoute = ({ children, requiredRole = null, allowedRoles = null }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace('/auth');
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ffffff" />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/auth" />;
  }

  // Normalize role for comparison (handle underscore/hyphen variations)
  const normalizeRole = (role) => {
    if (!role) return role;
    return role.replace(/_/g, "-");
  };

  const userRoleNormalized = normalizeRole(user?.role);

  // Check role access
  if (allowedRoles && Array.isArray(allowedRoles)) {
    // Multiple roles allowed - normalize all roles for comparison
    const normalizedAllowedRoles = allowedRoles.map(normalizeRole);
    if (!normalizedAllowedRoles.includes(userRoleNormalized)) {
      return <Redirect href="/dashboard" />;
    }
  } else if (requiredRole) {
    // For ADMIN role, also allow OWNER (owner has admin privileges)
    if (requiredRole === USER_ROLES.ADMIN) {
      const normalizedAdmin = normalizeRole(USER_ROLES.ADMIN);
      const normalizedOwner = normalizeRole(USER_ROLES.OWNER);
      if (userRoleNormalized !== normalizedAdmin && userRoleNormalized !== normalizedOwner) {
        return <Redirect href="/dashboard" />;
      }
    } else {
      // For other roles, check exact match (normalized)
      const normalizedRequired = normalizeRole(requiredRole);
      if (userRoleNormalized !== normalizedRequired) {
        return <Redirect href="/dashboard" />;
      }
    }
  }

  return children;
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ProtectedRoute;

