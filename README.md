# Household Manager App

אפליקציית Expo / React Native לניהול משק בית.

## הרצה מקומית

מתוך תיקיית הפרויקט:

```powershell
cd C:\household-manager-app
npm install
cmd /c npm start
```

במחשב הארגוני הזה לפעמים צריך מצב offline בגלל חסימות רשת / Netskope:

```powershell
cd C:\household-manager-app
cmd /c npx expo start --offline
```

אם רוצים ניקוי cache:

```powershell
cd C:\household-manager-app
cmd /c npx expo start --offline --clear
```

## איך לפתוח את האפליקציה

אחרי שהשרת עולה:

- בטלפון: לפתוח `Expo Go` ולסרוק את ה-QR
- באנדרואיד אמולטור: ללחוץ `a`
- רענון אפליקציה: ללחוץ `r`

## הערה על Windows / PowerShell

במחשב הזה `npx` עלול להיחסם ישירות מתוך PowerShell.
אם זה קורה, להשתמש ב-`cmd /c` לפני הפקודה.

דוגמאות:

```powershell
cmd /c npm start
cmd /c npx expo start --offline
```

## פקודות שימושיות

```powershell
cmd /c npm start
cmd /c npx expo start --offline
cmd /c npx expo start --offline --clear
```
