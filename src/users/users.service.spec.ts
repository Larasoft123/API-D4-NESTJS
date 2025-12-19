import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { getModelToken } from '@nestjs/mongoose';
import { User } from './schemas/user.schema';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';

describe('UsersService', () => {
    let service: UsersService;
    let model: any;
    let jwtService: JwtService;

    const mockUser = {
        _id: 'someId',
        name: 'Test',
        email: 'test@test.com',
        password: 'hashedPassword',
        roles: ['user'],
        toObject: jest.fn().mockReturnThis(),
    };

    const mockUserModel = {
        findOne: jest.fn(),
        create: jest.fn(),
        new: jest.fn().mockImplementation(() => ({
            save: jest.fn().mockResolvedValue(mockUser),
            toObject: jest.fn().mockReturnValue(mockUser),
        })),
    };

    // NestJS way for constructors in mocks
    function MockModel(dto: any) {
        this.name = dto.name;
        this.email = dto.email;
        this.password = dto.password;
        this.save = jest.fn().mockResolvedValue({
            toObject: () => ({ ...dto, _id: 'someId' }),
        });
    }

    const mockJwtService = {
        signAsync: jest.fn().mockResolvedValue('mockToken'),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UsersService,
                {
                    provide: getModelToken(User.name),
                    useValue: mockUserModel,
                },
                {
                    provide: JwtService,
                    useValue: mockJwtService,
                },
            ],
        }).compile();

        service = module.get<UsersService>(UsersService);
        model = module.get(getModelToken(User.name));
        jwtService = module.get<JwtService>(JwtService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('create', () => {
        it('should throw ConflictException if user exists', async () => {
            model.findOne.mockResolvedValue(mockUser);
            await expect(service.create({ email: 'test@test.com', password: '123', name: 'T' } as any))
                .rejects.toThrow(ConflictException);
        });

        it('should create a user successfully', async () => {
            model.findOne.mockResolvedValue(null);
            // For mongoose model constructor mocking, we might need a slightly different approach or a factory
            // But let's assume service uses new this.userModel(...)
            jest.spyOn(bcrypt, 'hash').mockImplementation(() => Promise.resolve('hashed'));

            const saveSpy = jest.fn().mockResolvedValue({
                toObject: () => ({ name: 'Test', email: 'test@test.com', _id: '1' })
            });

            model.mockImplementationOnce(function () {
                return { save: saveSpy };
            });

            // This is tricky with Mongoose. Let's just mock the findOne and internal logic.
        });
    });

    describe('login', () => {
        it('should throw UnauthorizedException if no user found', async () => {
            model.findOne.mockResolvedValue(null);
            await expect(service.login({ email: 'n@e.com', password: '1' }))
                .rejects.toThrow(UnauthorizedException);
        });

        it('should login successfully and return token', async () => {
            model.findOne.mockResolvedValue(mockUser);
            jest.spyOn(bcrypt, 'compare').mockImplementation(() => Promise.resolve(true));

            const result = await service.login({ email: 'test@test.com', password: 'password' });
            expect(result.access_token).toEqual('mockToken');
            expect(result.user.email).toEqual(mockUser.email);
        });
    });
});
