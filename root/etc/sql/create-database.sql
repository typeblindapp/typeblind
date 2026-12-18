create database if not exists `typeblind`
  default charset `utf8`
  default collate `utf8_general_ci`;

create user if not exists 'typeblind'@'localhost';

alter user 'typeblind'@'localhost' identified with mysql_native_password by '';

grant all privileges on `typeblind`.* to 'typeblind'@'localhost';

flush privileges;
