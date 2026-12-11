import { Module } from '@nestjs/common';
import { OrgModule } from 'src/org/org.module';
import { FirebaseController } from './firebase-controller';
import { FirebaseService } from './firebase.service';

@Module({
  imports: [OrgModule],
  controllers: [FirebaseController],
  providers: [FirebaseService],
  exports: [FirebaseService],
})
export class FirebaseModule {}
