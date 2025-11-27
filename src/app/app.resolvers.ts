import { Injectable } from "@angular/core";
import {
  ActivatedRouteSnapshot,
  Resolve,
  RouterStateSnapshot,
} from "@angular/router";
import { forkJoin, Observable, of } from "rxjs";
import { catchError, tap, switchMap } from "rxjs/operators";
import { MessagesService } from "app/layout/common/messages/messages.service";
import { NavigationService } from "app/core/navigation/navigation.service";
import { NotificationsService } from "app/layout/common/notifications/notifications.service";
import { QuickChatService } from "app/layout/common/quick-chat/quick-chat.service";
import { ShortcutsService } from "app/layout/common/shortcuts/shortcuts.service";
import { UserService } from "app/core/user/user.service";
import { User } from "app/core/user/user.types";

@Injectable({
  providedIn: "root",
})
export class InitialDataResolver implements Resolve<any> {
  /**
   * Constructor
   */
  constructor(

    private _navigationService: NavigationService, //Chargement menu
    private _userService: UserService // chargement utilisateur et roles
  ) {}

  // -----------------------------------------------------------------------------------------------------
  // @ Public methods
  // -----------------------------------------------------------------------------------------------------

  /**
   * 
   *
   * @param route
   * @param state
   */
  resolve(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<any> {
    // Handle user service - return empty user if not authenticated
    const user$ = this._userService.get().pipe(
      catchError((error) => {
        // If no token or invalid token, return empty user
        console.log('User not authenticated, returning empty user');
        const emptyUser: User = {
          id: '',
          nom: '',
          name: '',
          prenom: '',
          email: '',
          roles: [],
          fonction: '',
          change_password: false
        };
        // Emit empty user to the service so NavigationService can access it
        this._userService.user = emptyUser;
        return of(emptyUser);
      }),
      tap((user) => {
        // Ensure user is set in service even if no error occurred
        if (user) {
          this._userService.user = user;
        }
      }),
      // After user is set, get navigation
      switchMap((user) => {
        return forkJoin([
          of(user),
          this._navigationService.get(),
        ]);
      })
    );

    return user$;
  }
}
