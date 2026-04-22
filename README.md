# secrets-vault

Secrets vault is a project for self hosted vault access

## Principle

Baiscally, the project will work like so :

1. Connect to the website, using credentials
2. Enter the **vault phrase**, which should be different from the **password**
3. Get your secrets

## Encryption

The idea for encryption is :

* Passwords are stored in hashed form
* The **vault phrase** is absolutely not stored anywhere
* The **vault phrase** is not transferred through http request, and lives only locally. It decrypts whatever the API sends. If the **vault phrase** does not match, it is still decrypted, but it will probably not be the expected result.

