import pandas as pd
import joblib
import matplotlib.pyplot as plt 
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import mean_squared_error, r2_score, accuracy_score

#Load dataset
df = pd.read_csv(r"E:\AI Project\backend\Dataset\municipal_grievance_dataset.csv")
print(df.head(10))
print(df.isna())
print(df.isnull().sum())
df = df.dropna(subset=['Citizen Satisfaction (1-5)', 'Days to Resolve'])

#barchart
sns.barplot(data = df, x='Days to Resolve', y='Department')
plt.xlabel("Days to Resolve")
plt.ylabel("Department")
plt.title("barchart Day to Resolve wise")
plt.show()

#Linechart
sns.lineplot(data = df, x='Days to Resolve', y='Department')
plt.xlabel("Days to Resolve")
plt.ylabel("Department")
plt.title("Linechart Day to Resolve wise")
plt.show()

x=df[['Days to Resolve']]
y=df['Citizen Satisfaction (1-5)']

#Training a data
x_train, x_test, y_train, y_test = train_test_split(
    x, y, test_size=0.2, random_state=42
)

#LinearRegression
model = LinearRegression()
model.fit(x_train, y_train)
y_pred = model.predict(x_test)

print("MSE", mean_squared_error(y_test, y_pred))
print("R2", r2_score(y_test,y_pred,))

#DecisionTreeClassifier
clf = DecisionTreeClassifier(max_depth=5, random_state=42)
clf.fit(x_train, y_train)

y_pred = clf.predict(x_test)
print("Accuracy:", accuracy_score(y_test, y_pred))

#Joblib
joblib.dump(model, "linear_model.pkl")
joblib.dump(clf, "decision_tree.pkl")

print("Models saved successfully!")