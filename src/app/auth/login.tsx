import { useRouter } from "expo-router";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import LoginForm from "../../components/loginForm";

const LoginScreen = () => {
    const router = useRouter();

    const {mainContainer, titleText, formContainer, goToSignUp, goToSignUpText, goToSignUpButton, goToSignUpButtonText} = styles;
    return (
        <SafeAreaProvider style={mainContainer}>
            <Text style={titleText}>Enter Login Credentials</Text>
            <View style={formContainer}>
                <LoginForm />
                <View style={goToSignUp}>
                    <Text style={goToSignUpText}>Dont have an account</Text>
                    <TouchableOpacity onPress={() => router.push('./signup')} style={goToSignUpButton}>
                        <Text style={goToSignUpButtonText}>SignUp</Text>
                    </TouchableOpacity>
                </View>
            </View> 
        </SafeAreaProvider>
    )
}

const styles = StyleSheet.create({
    mainContainer : {
        flex:1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "#f8f9fa",
    },
    formContainer: {
        alignSelf: 'center',
        alignItems: 'flex-start',
        justifyContent: 'space-around',
        width: '95%',
        height:350,
        marginTop: 50,
        backgroundColor: 'white',
        ...Platform.select({
            ios:{
                shadowColor: 'black',
                shadowOffset: { width: 1.5, height: 1 },
                shadowOpacity: 0.5,
                shadowRadius: 3.84,
            },
            android: {
                elevation: 5,
                borderRadius: 10
            }
        }),
        padding: 10,
    },

    titleText: {
        color: '#2B3856',
        fontSize: 23,
    },
    goToSignUp: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        rowGap: '10%',
        width: '100%',
        height: 30,
    },
    goToSignUpText: {
        width: 'auto',
        color: '#36454F',
        fontSize: 14,
    },
    goToSignUpButton: {
        alignItems: 'center',
        justifyContent: 'center',
        width: '20%',
        marginLeft: 2,
        borderRadius: 10
    },
    goToSignUpButtonText: {
        color: '#2B3856',
        fontSize: 16,
        fontWeight: 400
    }
})

export default LoginScreen;