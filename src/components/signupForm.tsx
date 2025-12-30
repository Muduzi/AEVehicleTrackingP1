import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity } from 'react-native';


const SignUpForm = () => {
    const [formData, setFormData] = useState({username: '', email: '', password1: '', password2: ''})
    
    const handleOnchange = (name: string, value: string) => {
        setFormData((prev) => ({...prev, [name]: value}));
    };

    const handleSubmit = async () => {
        if(formData.password1 === formData.password2){
            console.log({ 
                username: formData.username, 
                email: formData.email,
                password: formData.password2
            })
            Alert.alert('Account Created Successfully')
        }else{
            Alert.alert('passwords do not match')
        }
        
    } 

    const {textInput, fieldText, formButton, formButtonText} = styles
    return (
            <ScrollView contentContainerStyle={styles.subContainer} style={{width:'100%'}}>
                <Text style={fieldText}>UserName</Text>
                <TextInput
                    style={textInput}
                    value={formData.username} 
                    onChangeText={(text) => handleOnchange('username', text) } 
                    placeholder='username'
                />
                <Text style={fieldText}>Email</Text>
                <TextInput
                    style={textInput}
                    value={formData.email} 
                    onChangeText={(text) => handleOnchange('email', text) } 
                    placeholder='email'
                    keyboardType="email-address"
                />
                <Text style={fieldText}>Password</Text>
                <TextInput
                    style={textInput}
                    value={formData.password1} 
                    onChangeText={(text) => handleOnchange('password1', text) } 
                    placeholder='password'
                />
                <Text style={fieldText}>Repeat Password</Text>
                <TextInput
                    style={textInput}
                    value={formData.password2} 
                    onChangeText={(text) => handleOnchange('password2', text) } 
                    placeholder='repeat password'
                />
                
                <TouchableOpacity onPress={handleSubmit} style={formButton}>
                    <Text style={formButtonText}>SignUp</Text>
                </TouchableOpacity>
            </ScrollView>
    );
}

const styles = StyleSheet.create({
    subContainer: {
        flexGrow:1,
        alignSelf: 'center',
        alignItems: 'flex-start',
        justifyContent: 'space-around',
        position: 'relative',
        rowGap: 35,
        width: '96%',
        marginBottom: 25,
        padding: 15,
        backgroundColor: 'white',
    },

    fieldText: {
        color: '#2B3856',
        fontSize: 15,
        width:'100%',
        height: 20,
    },

    titleText: {
        fontSize: 20,
    },

    textInput: {
        width:'100%',
        height: 20,
        color: '#36454F',
        fontSize: 15,
        backgroundColor: '#f8f9fa',
        borderColor: 'transparent',
        borderWidth: 1,
        borderRadius: 15,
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
        }),
        marginBottom: 10

    },

    formButtonText: {
        color: 'white',
        fontSize: 14
    }

})
export default SignUpForm;

