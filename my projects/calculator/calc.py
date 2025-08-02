#ask user to input values
num1=float(input("Enter first numer: "))
num2=float(input("Enter second number: "))
operation=input("Ener Operation(+,-,*,/): ")

#perform calculation
if operation =='+':
 result=num1+num2
 print(f"{num1} + {num2} = {result}")

elif operation =='-':
 result=num1-num2
 print(f"{num1} - {num2} = {result}")

elif operation =='*':
 result=num1*num2
 print(f"{num1} * {num2} = {result}")

elif operation =='/':
 if num2 !=0:
  result=num1/num2
  print(f"{num1} / {num2} = {result}")

 else:
  print("Error")

else:
 print("Invalid operation")