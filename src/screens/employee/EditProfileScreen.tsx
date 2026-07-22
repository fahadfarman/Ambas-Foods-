import React, { useState } from "react";
import { Image, View } from "react-native";
import { Button, HelperText, TextInput } from "react-native-paper";
import * as ImagePicker from "expo-image-picker";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenContainer } from "@/components/ScreenContainer";
import { useAuth } from "@/hooks/useAuth";
import { updateEmployee } from "@/services/employeeService";
import { uploadProfilePhoto } from "@/services/storageService";
import { useAppDispatch } from "@/store/hooks";
import { profileUpdated } from "@/store/slices/authSlice";
import type { EmployeeStackParamList } from "@/navigation/types";

export function EditProfileScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<EmployeeStackParamList>>();
  const dispatch = useAppDispatch();
  const { profile } = useAuth();

  const [fullName, setFullName] = useState(profile?.fullName ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [photoUri, setPhotoUri] = useState<string | null>(profile?.profilePhotoUrl ?? null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handlePickPhoto() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.7, allowsEditing: true, aspect: [1, 1] });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function handleSave() {
    if (!profile) return;
    if (fullName.trim().length < 2) {
      setError("Name is required");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      let profilePhotoUrl = profile.profilePhotoUrl;
      if (photoUri && photoUri !== profile.profilePhotoUrl) {
        profilePhotoUrl = await uploadProfilePhoto(profile.id, photoUri);
      }
      const patch = { fullName: fullName.trim(), phone: phone.trim(), profilePhotoUrl };
      await updateEmployee(profile.id, patch, profile.id, profile.fullName);
      dispatch(profileUpdated(patch));
      navigation.goBack();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScreenContainer>
      <View style={{ alignItems: "center", gap: 8 }}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={{ width: 96, height: 96, borderRadius: 48 }} />
        ) : null}
        <Button mode="outlined" icon="image-outline" onPress={handlePickPhoto}>
          Change Photo
        </Button>
      </View>

      <TextInput label="Full Name" mode="outlined" value={fullName} onChangeText={setFullName} />
      <TextInput label="Phone" mode="outlined" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />

      {error ? <HelperText type="error">{error}</HelperText> : null}

      <Button mode="contained" onPress={handleSave} loading={submitting} disabled={submitting}>
        Save Changes
      </Button>
    </ScreenContainer>
  );
}
