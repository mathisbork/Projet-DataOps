@echo off
echo lancement de la backup de la base de données
set horodatage=%date:~6,4%-%date:~3,2%-%date:~0,2%_%time:~0,2%-%time:~3,2%
set horodatage=%horodatage: =0%

docker exec projet-dataops-db-1 mysqldump -h localhost -u root -ppasspass --databases MOOVOPS > "backups\dump_complet_%horodatage%.sql"

echo backup de la base de données terminée
pause