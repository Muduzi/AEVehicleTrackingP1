import { Feather } from '@expo/vector-icons';
import { useState } from "react";
import { Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useAuth } from "../context/authcontext";

const LoginForm = () => {
    const [ formData, setFormData ] = useState({ username: '', password: '' });
    const [ showPassword, setShowPassword ] = useState(false);
    const { login } = useAuth();

    const handleSubmit = async () => {
        try {
            console.log('Logging in with username:', formData.username);
            await login(formData);
        } catch (error) {
            console.error('Login failed:', error);
            alert('Login failed. Please check your credentials and try again.');
        }
    };

    const handleOnchange = (name: string, value: string) => {
        setFormData({ ...formData, [name]: value });
    }

    const handleShowPassword = () => {
        setShowPassword(!showPassword);
    }

    const { subContainer, fieldText, userNameInput, passwordContainer, passwordInput, formButton, formButtonText  } = styles;

    return (
         <View style={subContainer}>
            <Text style={fieldText}>User Name</Text>
            <TextInput
                style={userNameInput}
                value={formData.username} 
                onChangeText={(text) => handleOnchange('username', text) } 
                placeholder='enter userName'
            />
            <Text style={fieldText}>Password</Text>
            <View style={passwordContainer}>
                <TextInput
                    style={passwordInput}
                    value={formData.password} 
                    onChangeText={(text) => handleOnchange('password', text) } 
                    placeholder='enter password'
                    secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={handleShowPassword}>
                    <Feather name={showPassword ? "eye": 'eye-off'} size={20} color={showPassword ? 'gray':'#2B3856'}/>
                </TouchableOpacity>
    
            </View>
            <TouchableOpacity onPress={handleSubmit} style={formButton}>
                <Text style={formButtonText}>Login</Text>
            </TouchableOpacity>
        </View>
    );
};


const styles = StyleSheet.create({
    subContainer: {
        alignSelf: 'center',
        alignItems: 'flex-start',
        justifyContent: 'space-around',
        width: '95%',
        height:300,
    },

    fieldText: {
        color: '#2B3856',
        fontSize: 17,
        width:'100%',
        height: 20,
    },

    userNameInput: {
        width:'100%',
        height: 50,
        color: '#36454F',
        fontSize: 15,
        backgroundColor: '#f8f9fa',
        borderColor: 'transparent',
        borderWidth: 1,
        borderRadius: 15,
    },

    passwordContainer: {
        alignItems: 'center',
        flexDirection: 'row',
        width:'100%',
        height: 50,
        backgroundColor: '#f8f9fa',
        borderRadius: 15,
    },

    passwordInput: {
        width:'92%',
        height: 50,
        color: '#36454F',
        fontSize: 15,
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        borderWidth: 0,
        borderRadius: 15,
    },

    inputFocused: {
        borderWidth: 1,
        borderColor: '#2B3856'
    },

    formButton: {
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        color: 'white',
        paddingVertical: 10,
        paddingHorizontal: 50,
        backgroundColor: '#2B3856',
        borderRadius: 15,

        ...Platform.select({
            ios: {
                shadowColor: 'black',
                shadowOffset: { width: 1.5, height: 1 },
                shadowOpacity: 0.5,
                shadowRadius: 3.84,
            },
            android: {
                elevation: 1,
                borderRadius: 15
            }
        })

    },

    formButtonText: {
        color: 'white',
        fontSize: 14
    }
});

export default LoginForm;