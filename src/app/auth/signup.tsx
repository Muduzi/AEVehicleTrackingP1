import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import SignUpForm from "../../components/signupForm";



const SignUpScreen = () => {
    const {mainContainer} = styles

    return(
        <SafeAreaProvider style={mainContainer}>
            <SignUpForm/>
        </SafeAreaProvider>
    )
}

const styles = StyleSheet.create({
    mainContainer : {
        flex:1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'white',
    },

    titleText: {
        fontSize: 20,
    },
})

export default SignUpScreen;