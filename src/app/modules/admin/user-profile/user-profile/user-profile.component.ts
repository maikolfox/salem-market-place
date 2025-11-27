import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SecService } from 'app/core/sec/sec.service';
import { UserService } from 'app/core/user/user.service';
import { User } from 'app/core/user/user.types';

@Component({
  selector: 'app-user-profile',
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.scss']
})
export class UserProfileComponent implements OnInit {
  user:User
  _roleMap={
    [SecService.permissions.ROLE_CONSULT_PRET_ENTREPRISE] :"CONSULTER PRET ENTREPRISE",
    [SecService.permissions.ROLE_CONSULT_PRET_PARTICULIER] :"CONSULTER PRET PARTICULIER",



  }
  constructor(private _userService: UserService,private _router: Router) { }

  ngOnInit(): void {

    this._userService.user$.subscribe(user => {
      this.user = user;
    });
  }

}
